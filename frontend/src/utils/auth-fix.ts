/**
 * Authentication Fix Utility
 * This utility helps clear stale authentication data and force fresh login
 */

export class AuthFix {
  static clearAuthStorage() {
    try {
      // Clear all auth-related localStorage items
      localStorage.removeItem('auth-storage');
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      
      // Clear any other potential auth keys
      Object.keys(localStorage).forEach(key => {
        if (key.includes('auth') || key.includes('token') || key.includes('user')) {
          localStorage.removeItem(key);
        }
      });
      
      console.log('✅ Auth storage cleared successfully');
      return true;
    } catch (error) {
      console.error('❌ Error clearing auth storage:', error);
      return false;
    }
  }

  static clearAllStorage() {
    try {
      localStorage.clear();
      sessionStorage.clear();
      console.log('✅ All browser storage cleared');
      return true;
    } catch (error) {
      console.error('❌ Error clearing storage:', error);
      return false;
    }
  }

  static redirectToRegister() {
    window.location.href = '/register';
  }

  static redirectToLogin() {
    window.location.href = '/login';
  }

  static async fixAuthentication() {
    console.log('🔧 Starting authentication fix...');
    
    // Step 1: Clear storage
    this.clearAuthStorage();
    
    // Step 2: Wait a moment
    await new Promise(resolve => setTimeout(resolve, 500));
    
    // Step 3: Redirect to registration
    console.log('🔄 Redirecting to registration...');
    this.redirectToRegister();
  }
}

// Auto-fix function that can be called from console
(window as Record<string, unknown>).fixAuth = () => {
  AuthFix.fixAuthentication();
};

console.log('🛠️ Auth Fix Utility Loaded');
console.log('💡 Run fixAuth() in console to automatically fix authentication issues');
