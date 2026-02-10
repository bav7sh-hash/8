(function () {
  var authLoading = document.getElementById('auth-loading');
  var adminContent = document.getElementById('admin-content');
  var adminLogout = document.getElementById('admin-logout');

  function showPage(pageId) {
    document.querySelectorAll('.admin-page').forEach(function (p) {
      p.classList.remove('active');
    });
    document.querySelectorAll('.admin-sidebar nav a[data-page]').forEach(function (a) {
      a.classList.remove('active');
      if (a.getAttribute('data-page') === pageId) a.classList.add('active');
    });
    var page = document.getElementById('page-' + pageId);
    if (page) page.classList.add('active');
  }

  document.querySelectorAll('.admin-sidebar nav a[data-page]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      showPage(a.getAttribute('data-page'));
    });
  });

  if (adminLogout) {
    adminLogout.addEventListener('click', function () {
      if (typeof firebaseAuth !== 'undefined') firebaseAuth.signOut();
      window.location.href = 'index.html';
    });
  }

  function showAdmin() {
    if (authLoading) authLoading.style.display = 'none';
    if (adminContent) adminContent.style.display = 'block';
  }

  function redirectToPublic() {
    window.location.replace('index.html');
  }

  if (typeof firebaseAuth === 'undefined') {
    console.error('Firebase Auth not available');
    redirectToPublic();
    return;
  }

  // Additional security: Check immediately if user is authenticated and authorized
  var currentUser = firebaseAuth.currentUser;
  if (!currentUser || currentUser.email !== 'bav7sh@gmail.com') {
    console.error('Direct access attempt - user not authenticated or unauthorized:', currentUser ? currentUser.email : 'no user');
    redirectToPublic();
    return;
  }

  firebaseAuth.onAuthStateChanged(function (user) {
    if (!user) {
      redirectToPublic();
      return;
    }
    
    // Check if the authenticated user is the authorized admin
    if (user.email !== 'bav7sh@gmail.com') {
      console.error('Unauthorized access attempt by:', user.email);
      alert('Access denied. Only authorized administrators can access this dashboard.');
      firebaseAuth.signOut().then(function() {
        redirectToPublic();
      });
      return;
    }
    
    console.log('Admin access granted for:', user.email);
    showAdmin();
    
    // Display admin info in dashboard
    var adminEmailDisplay = document.getElementById('admin-email');
    if (adminEmailDisplay) {
      adminEmailDisplay.textContent = user.email;
    }
    
    loadDashboard();
    loadManageRecords();
    loadPortfolioContentForm();
  });

  // ----- Dashboard -----
  function loadDashboard() {
    if (typeof firebaseDb === 'undefined') return;

    firebaseDb.collection('sales').orderBy('date', 'desc').onSnapshot(function (snap) {
      var docs = snap.docs || [];
      var total = docs.length;
      var totalEarnings = 0;
      var now = new Date();
      var thisMonth = 0;

      docs.forEach(function (doc) {
        var d = doc.data();
        var p = Number(d.price) || 0;
        totalEarnings += p;
        var date = d.date && d.date.toDate ? d.date.toDate() : (d.date ? new Date(d.date) : null);
        if (date && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear()) {
          thisMonth++;
        }
      });

      var statTotal = document.getElementById('stat-total-sales');
      var statEarnings = document.getElementById('stat-total-earnings');
      var statMonthly = document.getElementById('stat-monthly');
      if (statTotal) statTotal.textContent = total;
      if (statEarnings) statEarnings.textContent = '₹' + totalEarnings.toLocaleString();
      if (statMonthly) statMonthly.textContent = thisMonth;

      var tbody = document.getElementById('recent-clients');
      if (tbody) {
        tbody.innerHTML = docs.slice(0, 10).map(function (doc) {
          var d = doc.data();
          var date = d.date && d.date.toDate ? d.date.toDate() : (d.date ? new Date(d.date) : '—');
          var dateStr = date && date.toLocaleDateString ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
          var priceStr = d.price != null ? '₹' + Number(d.price).toLocaleString() : '—';
          return '<tr><td>' + (d.clientName || '—') + '</td><td>' + (d.shopName || '—') + '</td><td>' + (d.websiteType || '—') + '</td><td>' + priceStr + '</td><td>' + dateStr + '</td></tr>';
        }).join('');
      }
    });
  }

  // ----- Add Sale Form -----
  var formAddSale = document.getElementById('form-add-sale');
  if (formAddSale) {
    formAddSale.addEventListener('submit', function (e) {
      e.preventDefault();
      if (typeof firebaseDb === 'undefined') return;

      var dateVal = document.getElementById('date').value;
      var date = dateVal ? firebase.firestore.Timestamp.fromDate(new Date(dateVal)) : firebase.firestore.Timestamp.now();

      firebaseDb.collection('sales').add({
        clientName: document.getElementById('clientName').value.trim(),
        shopName: document.getElementById('shopName').value.trim(),
        phone: (document.getElementById('phone').value || '').trim(),
        websiteType: document.getElementById('websiteType').value,
        price: Number(document.getElementById('price').value) || 0,
        date: date,
        websiteLink: (document.getElementById('websiteLink').value || '').trim(),
        notes: (document.getElementById('notes').value || '').trim()
      }).then(function () {
        formAddSale.reset();
        document.getElementById('date').value = new Date().toISOString().slice(0, 10);
        showPage('dashboard');
      }).catch(function (err) {
        alert('Failed to save: ' + (err.message || 'Unknown error'));
      });
    });
  }

  // Set default date on Add Sale page
  var dateInput = document.getElementById('date');
  if (dateInput) dateInput.value = new Date().toISOString().slice(0, 10);

  // ----- Manage Records -----
  var modal = document.getElementById('edit-modal');
  var formEditRecord = document.getElementById('form-edit-record');
  var modalCancel = document.getElementById('modal-cancel');

  function loadManageRecords() {
    if (typeof firebaseDb === 'undefined') return;

    firebaseDb.collection('sales').orderBy('date', 'desc').onSnapshot(function (snap) {
      var tbody = document.getElementById('manage-tbody');
      if (!tbody) return;

      var docs = snap.docs || [];
      tbody.innerHTML = docs.map(function (doc) {
        var d = doc.data();
        var date = d.date && d.date.toDate ? d.date.toDate() : (d.date ? new Date(d.date) : null);
        var dateStr = date && date.toISOString ? date.toISOString().slice(0, 10) : '—';
        var priceStr = d.price != null ? '₹' + Number(d.price).toLocaleString() : '—';
        var linkCell = d.websiteLink ? '<a href="' + d.websiteLink + '" target="_blank" rel="noopener">Link</a>' : '—';
        return '<tr data-id="' + doc.id + '">' +
          '<td>' + (d.clientName || '—') + '</td>' +
          '<td>' + (d.shopName || '—') + '</td>' +
          '<td>' + (d.websiteType || '—') + '</td>' +
          '<td>' + priceStr + '</td>' +
          '<td>' + dateStr + '</td>' +
          '<td>' + linkCell + '</td>' +
          '<td><div class="table-actions">' +
            '<button type="button" class="btn btn-outline btn-edit">Edit</button>' +
            '<button type="button" class="btn btn-danger btn-delete">Delete</button>' +
          '</div></td></tr>';
      }).join('');

      tbody.querySelectorAll('.btn-edit').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var row = btn.closest('tr');
          var id = row.getAttribute('data-id');
          openEditModal(id);
        });
      });
      tbody.querySelectorAll('.btn-delete').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var row = btn.closest('tr');
          var id = row.getAttribute('data-id');
          if (confirm('Delete this record?')) {
            firebaseDb.collection('sales').doc(id).delete().catch(function (err) {
              alert('Delete failed: ' + err.message);
            });
          }
        });
      });
    });
  }

  function openEditModal(id) {
    firebaseDb.collection('sales').doc(id).get().then(function (doc) {
      if (!doc.exists) return;
      var d = doc.data();
      document.getElementById('edit-record-id').value = id;
      document.getElementById('edit-clientName').value = d.clientName || '';
      document.getElementById('edit-shopName').value = d.shopName || '';
      document.getElementById('edit-phone').value = d.phone || '';
      document.getElementById('edit-websiteType').value = d.websiteType || 'cake shop';
      document.getElementById('edit-price').value = d.price != null ? d.price : '';
      var date = d.date && d.date.toDate ? d.date.toDate() : (d.date ? new Date(d.date) : null);
      document.getElementById('edit-date').value = date && date.toISOString ? date.toISOString().slice(0, 10) : '';
      document.getElementById('edit-websiteLink').value = d.websiteLink || '';
      document.getElementById('edit-notes').value = d.notes || '';
      modal.style.display = 'flex';
    });
  }

  if (modalCancel) {
    modalCancel.addEventListener('click', function () {
      modal.style.display = 'none';
    });
  }

  if (formEditRecord) {
    formEditRecord.addEventListener('submit', function (e) {
      e.preventDefault();
      var id = document.getElementById('edit-record-id').value;
      var dateVal = document.getElementById('edit-date').value;
      var date = dateVal ? firebase.firestore.Timestamp.fromDate(new Date(dateVal)) : firebase.firestore.Timestamp.now();

      firebaseDb.collection('sales').doc(id).update({
        clientName: document.getElementById('edit-clientName').value.trim(),
        shopName: document.getElementById('edit-shopName').value.trim(),
        phone: document.getElementById('edit-phone').value.trim(),
        websiteType: document.getElementById('edit-websiteType').value,
        price: Number(document.getElementById('edit-price').value) || 0,
        date: date,
        websiteLink: document.getElementById('edit-websiteLink').value.trim(),
        notes: document.getElementById('edit-notes').value.trim()
      }).then(function () {
        modal.style.display = 'none';
      }).catch(function (err) {
        alert('Update failed: ' + err.message);
      });
    });
  }

  // ----- Edit Portfolio Content -----
  function loadPortfolioContentForm() {
    if (typeof firebaseDb === 'undefined') return;

    firebaseDb.collection('portfolioContent').doc('site').onSnapshot(function (snap) {
      var d = snap.exists() ? snap.data() : {};
      document.getElementById('edit-heroTitle').value = d.heroTitle || 'Freelance Web Developer';
      document.getElementById('edit-heroSubtitle').value = d.heroSubtitle || 'Building modern websites for businesses. Cake shops, bakeries, stores & more.';
      document.getElementById('edit-aboutText').value = d.aboutText || "I'm a freelance web developer specializing in custom websites for small businesses. From cake shops to bakeries and online stores, I build fast, responsive sites that help you grow.";
      document.getElementById('edit-contactEmail').value = d.contactEmail || 'bbavesh2007@gmail.com';
      document.getElementById('edit-contactPhone').value = d.contactPhone || '+91 7010 480 897';
    }, function(error) {
      console.error('Error loading portfolio content:', error);
    });
  }

  var formEditContent = document.getElementById('form-edit-content');
  if (formEditContent) {
    formEditContent.addEventListener('submit', function (e) {
      e.preventDefault();
      if (typeof firebaseDb === 'undefined') return;

      var data = {
        heroTitle: document.getElementById('edit-heroTitle').value.trim(),
        heroSubtitle: document.getElementById('edit-heroSubtitle').value.trim(),
        aboutText: document.getElementById('edit-aboutText').value.trim(),
        contactEmail: document.getElementById('edit-contactEmail').value.trim(),
        contactPhone: document.getElementById('edit-contactPhone').value.trim()
      };

      console.log('Saving portfolio content:', data);
      firebaseDb.collection('portfolioContent').doc('site').set(data, { merge: true }).then(function () {
        console.log('Portfolio content saved successfully');
        // Show enhanced success message
        var successMsg = document.createElement('div');
        successMsg.className = 'success-message';
        successMsg.innerHTML = '✓ Content saved successfully! <br><small>Contact info updated: ' + data.contactEmail + ' | ' + data.contactPhone + '</small>';
        document.body.appendChild(successMsg);
        
        // Add entrance animation
        setTimeout(() => {
          successMsg.style.transform = 'translateX(0)';
        }, 100);
        
        // Remove after delay
        setTimeout(() => {
          successMsg.style.transform = 'translateX(400px)';
          setTimeout(() => successMsg.remove(), 300);
        }, 4000);
      }).catch(function (err) {
        console.error('Error saving portfolio content:', err);
        // Enhanced error message
        var errorMsg = document.createElement('div');
        errorMsg.style.cssText = 'position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #dc2626, #b91c1c); color: #fff; padding: 1rem 1.5rem; border-radius: 10px; z-index: 1000; font-weight: 600; animation: slideInFromRight 0.3s ease-out;';
        errorMsg.textContent = '✗ Save failed: ' + err.message;
        document.body.appendChild(errorMsg);
        setTimeout(() => errorMsg.remove(), 4000);
      });
    });
  }
})();
