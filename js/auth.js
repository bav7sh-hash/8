(function () {
  console.log('Auth script loaded');
  
  if (typeof firebaseAuth === 'undefined') {
    console.error('firebaseAuth is undefined - Firebase not initialized');
    return;
  }

  var btnLogin = document.getElementById('btn-login');
  var btnLogout = document.getElementById('btn-logout');
  var adminLink = document.getElementById('admin-link');

  console.log('Found elements:', {
    btnLogin: !!btnLogin,
    btnLogout: !!btnLogout,
    adminLink: !!adminLink
  });

  function updateUI(user) {
    console.log('Updating UI for user:', user ? user.email : 'null');
    if (btnLogin) btnLogin.hidden = !!user;
    if (btnLogout) btnLogout.hidden = !user;
    // Only show admin link to authorized admin (bav7sh@gmail.com)
    if (adminLink) {
      var isAdmin = user && user.email === 'bav7sh@gmail.com';
      adminLink.style.display = isAdmin ? 'block' : 'none';
      if (isAdmin) {
        console.log('Admin access granted, showing admin link');
      }
    }
  }

  firebaseAuth.onAuthStateChanged(function (user) {
    console.log('Auth state changed:', user ? user.email : 'signed out');
    updateUI(user);
  });

  if (btnLogin) {
    btnLogin.addEventListener('click', function () {
      console.log('Login button clicked');
      // Disable button to prevent multiple clicks
      btnLogin.disabled = true;
      btnLogin.textContent = 'Signing in...';
      
      var provider = new firebase.auth.GoogleAuthProvider();
      firebaseAuth.signInWithPopup(provider).then(function(result) {
        console.log('Sign in successful:', result.user.email);
        btnLogin.textContent = 'Sign in with Google';
        btnLogin.disabled = false;
      }).catch(function (err) {
        console.error('Sign in error:', err);
        btnLogin.textContent = 'Sign in with Google';
        btnLogin.disabled = false;
        
        // Don't show alert for popup cancellation
        if (err.code !== 'auth/cancelled-popup-request' && err.code !== 'auth/popup-closed-by-user') {
          alert('Sign in failed: ' + (err.message || 'Unknown error'));
        }
      });
    });
  }

  if (btnLogout) {
    btnLogout.addEventListener('click', function () {
      console.log('Logout button clicked');
      firebaseAuth.signOut().then(function() {
        console.log('Sign out successful');
      }).catch(function(err) {
        console.error('Sign out error:', err);
      });
    });
  }
})();
