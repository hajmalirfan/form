document.addEventListener('DOMContentLoaded', () => {
  // --- DOM Elements ---
  const htmlElement = document.documentElement;
  const themeToggle = document.getElementById('theme-toggle');
  const form = document.getElementById('registration-form');
  const stepPanels = document.querySelectorAll('.form-step-panel');
  const stepItems = document.querySelectorAll('.step-item');
  const stepConnectors = document.querySelectorAll('.step-connector');
  
  const prevBtn = document.getElementById('prev-btn');
  const nextBtn = document.getElementById('next-btn');
  const successPanel = document.getElementById('success-panel');
  const resetBtn = document.getElementById('reset-btn');
  
  // File Upload Elements
  const fileInput = document.getElementById('profile-pic');
  const uploadWrapper = document.getElementById('profile-preview-wrapper');
  const uploadContainer = document.querySelector('.profile-upload-container');
  const imgPreview = document.getElementById('profile-img-preview');
  const placeholder = document.getElementById('profile-placeholder');
  const fileError = document.getElementById('profile-pic-error');
  
  // Form Inputs
  const fullNameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('email');
  const phoneInput = document.getElementById('phone');
  const dobInput = document.getElementById('dob');
  
  const streetInput = document.getElementById('street');
  const cityInput = document.getElementById('city');
  const stateInput = document.getElementById('state');
  const zipInput = document.getElementById('zipcode');
  const countrySelect = document.getElementById('country');
  
  const linkedinInput = document.getElementById('linkedin');
  const githubInput = document.getElementById('github');
  const agreeTermsCheckbox = document.getElementById('agree-terms');
  
  // Review Elements
  const revAvatar = document.getElementById('review-avatar');
  const revName = document.getElementById('rev-name');
  const revEmail = document.getElementById('rev-email');
  const revPhone = document.getElementById('rev-phone');
  const revDob = document.getElementById('rev-dob');
  
  const revStreet = document.getElementById('rev-street');
  const revCity = document.getElementById('rev-city');
  const revState = document.getElementById('rev-state');
  const revZip = document.getElementById('rev-zip');
  const revCountry = document.getElementById('rev-country');
  
  const revLinkedin = document.getElementById('rev-linkedin');
  const revGithub = document.getElementById('rev-github');
  const revNotifications = document.getElementById('rev-notifications');
  const revNewsletter = document.getElementById('rev-newsletter');
  
  const refNumber = document.getElementById('ref-number');

  // --- State Variables ---
  let currentStep = 1;
  const totalSteps = 4;
  let profileImageBase64 = ''; // Base64 cache for review page and reset
  
  // --- Theme Toggle Implementation ---
  const savedTheme = localStorage.getItem('theme') || 'dark';
  htmlElement.setAttribute('data-theme', savedTheme);
  
  themeToggle.addEventListener('click', () => {
    const currentTheme = htmlElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    htmlElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  });

  // --- Profile Pic Image Preview Handler ---
  function handleImageFile(file) {
    fileError.textContent = '';
    
    if (!file) return;
    
    // File validation
    if (!file.type.startsWith('image/')) {
      fileError.textContent = 'Please choose a valid image file (JPG, PNG, GIF).';
      return;
    }
    
    if (file.size > 2 * 1024 * 1024) { // 2MB
      fileError.textContent = 'File size must be under 2MB.';
      return;
    }
    
    const reader = new FileReader();
    reader.onload = (e) => {
      profileImageBase64 = e.target.result;
      imgPreview.src = profileImageBase64;
      imgPreview.classList.remove('hidden');
      placeholder.classList.add('hidden');
      
      // Update the review page avatar immediately
      revAvatar.src = profileImageBase64;
    };
    reader.readAsDataURL(file);
  }

  // Click Trigger
  uploadWrapper.addEventListener('click', () => fileInput.click());
  fileInput.addEventListener('change', (e) => handleImageFile(e.target.files[0]));

  // Drag & Drop Trigger
  ['dragenter', 'dragover'].forEach(eventName => {
    uploadContainer.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadContainer.classList.add('dragover');
    }, false);
  });

  ['dragleave', 'drop'].forEach(eventName => {
    uploadContainer.addEventListener(eventName, (e) => {
      e.preventDefault();
      uploadContainer.classList.remove('dragover');
    }, false);
  });

  uploadContainer.addEventListener('drop', (e) => {
    const dt = e.dataTransfer;
    const files = dt.files;
    handleImageFile(files[0]);
  });

  // --- Real-time Phone Formatter ---
  // Formats to: (XXX) XXX-XXXX
  phoneInput.addEventListener('input', (e) => {
    let input = e.target.value.replace(/\D/g, ''); // Remove all non-digits
    if (input.length > 10) input = input.substring(0, 10);
    
    let formatted = '';
    if (input.length > 0) {
      formatted = '(' + input.substring(0, 3);
    }
    if (input.length >= 4) {
      formatted += ') ' + input.substring(3, 6);
    }
    if (input.length >= 7) {
      formatted += '-' + input.substring(6, 10);
    } else if (input.length > 3) {
      // Allow writing numbers like (123) 4 without dashes yet
    } else if (input.length > 0) {
      // Just brackets
    }
    e.target.value = input.length > 0 ? formatted : '';
  });

  // --- Real-time validation helper functions ---
  function setError(inputElement, errorElement, message) {
    const group = inputElement.closest('.form-group') || inputElement.closest('.checkbox-list');
    if (group) group.classList.add('invalid');
    errorElement.textContent = message;
    return false;
  }

  function clearError(inputElement, errorElement) {
    const group = inputElement.closest('.form-group') || inputElement.closest('.checkbox-list');
    if (group) group.classList.remove('invalid');
    errorElement.textContent = '';
    return true;
  }

  // Email format check
  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  // URL Format check
  function isValidURL(url) {
    if (!url) return true; // Optional URL field
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  }

  // Age validation: checks if user is at least 13 years old
  function isOlderThan13(dobString) {
    if (!dobString) return false;
    const dob = new Date(dobString);
    const today = new Date();
    
    // Check if dob is in the future
    if (dob > today) return false;

    let age = today.getFullYear() - dob.getFullYear();
    const monthDiff = today.getMonth() - dob.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
      age--;
    }
    return age >= 13;
  }

  // --- Dynamic Single Input Validation ---
  function validateInput(input) {
    if (input.id === 'full-name') {
      const errorSpan = document.getElementById('full-name-error');
      if (input.value.trim().length < 2) {
        return setError(input, errorSpan, 'Please enter a name with at least 2 characters.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'email') {
      const errorSpan = document.getElementById('email-error');
      if (!input.value.trim()) {
        return setError(input, errorSpan, 'Email address is required.');
      }
      if (!isValidEmail(input.value.trim())) {
        return setError(input, errorSpan, 'Please enter a valid email address.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'phone') {
      const errorSpan = document.getElementById('phone-error');
      const digits = input.value.replace(/\D/g, '');
      if (digits.length < 10) {
        return setError(input, errorSpan, 'Please enter a 10-digit phone number.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'dob') {
      const errorSpan = document.getElementById('dob-error');
      if (!input.value) {
        return setError(input, errorSpan, 'Date of birth is required.');
      }
      if (new Date(input.value) > new Date()) {
        return setError(input, errorSpan, 'Date of birth cannot be in the future.');
      }
      if (!isOlderThan13(input.value)) {
        return setError(input, errorSpan, 'You must be at least 13 years old.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'street') {
      const errorSpan = document.getElementById('street-error');
      if (!input.value.trim()) {
        return setError(input, errorSpan, 'Street address is required.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'city') {
      const errorSpan = document.getElementById('city-error');
      if (!input.value.trim()) {
        return setError(input, errorSpan, 'City is required.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'state') {
      const errorSpan = document.getElementById('state-error');
      if (!input.value.trim()) {
        return setError(input, errorSpan, 'State/Province is required.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'zipcode') {
      const errorSpan = document.getElementById('zipcode-error');
      if (!input.value.trim()) {
        return setError(input, errorSpan, 'ZIP/Postal code is required.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'country') {
      const errorSpan = document.getElementById('country-error');
      if (!input.value) {
        return setError(input, errorSpan, 'Please select a country.');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'linkedin') {
      const errorSpan = document.getElementById('linkedin-error');
      if (input.value && !isValidURL(input.value)) {
        return setError(input, errorSpan, 'Please enter a valid URL (including http/https).');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'github') {
      const errorSpan = document.getElementById('github-error');
      if (input.value && !isValidURL(input.value)) {
        return setError(input, errorSpan, 'Please enter a valid URL (including http/https).');
      }
      return clearError(input, errorSpan);
    }

    if (input.id === 'agree-terms') {
      const errorSpan = document.getElementById('agree-terms-error');
      if (!input.checked) {
        return setError(input, errorSpan, 'You must agree to the Terms and Privacy Policy to proceed.');
      }
      return clearError(input, errorSpan);
    }

    return true;
  }

  // Bind key up & blur validations for better interactive UX
  const textInputs = form.querySelectorAll('input[type="text"], input[type="email"], input[type="tel"], input[type="url"], input[type="date"], select');
  textInputs.forEach(input => {
    input.addEventListener('blur', () => validateInput(input));
    input.addEventListener('input', () => {
      // Clear error immediately if user resolves issues
      const group = input.closest('.form-group');
      if (group && group.classList.contains('invalid')) {
        validateInput(input);
      }
    });
  });

  agreeTermsCheckbox.addEventListener('change', () => validateInput(agreeTermsCheckbox));

  // --- Step Validator ---
  function isStepValid(step) {
    let isValid = true;
    
    if (step === 1) {
      // Profile Picture validation (optional for build, but nice alert if wanted. Let's make it optional)
      const nameVal = validateInput(fullNameInput);
      const emailVal = validateInput(emailInput);
      const phoneVal = validateInput(phoneInput);
      const dobVal = validateInput(dobInput);
      
      isValid = nameVal && emailVal && phoneVal && dobVal;
    }
    else if (step === 2) {
      const streetVal = validateInput(streetInput);
      const cityVal = validateInput(cityVal = cityInput);
      const stateVal = validateInput(stateInput);
      const zipVal = validateInput(zipInput);
      const countryVal = validateInput(countrySelect);
      
      isValid = streetVal && cityVal && stateVal && zipVal && countryVal;
    }
    else if (step === 3) {
      const linkedinVal = validateInput(linkedinInput);
      const githubVal = validateInput(githubInput);
      const termsVal = validateInput(agreeTermsCheckbox);
      
      isValid = linkedinVal && githubVal && termsVal;
    }

    return isValid;
  }

  // --- Gather & Populate Review Details ---
  function populateReviewPanel() {
    // Basics
    revName.textContent = fullNameInput.value || '-';
    revEmail.textContent = emailInput.value || '-';
    revPhone.textContent = phoneInput.value || '-';
    
    if (dobInput.value) {
      const dobDate = new Date(dobInput.value);
      revDob.textContent = dobDate.toLocaleDateString(undefined, {
        year: 'numeric', month: 'long', day: 'numeric'
      });
    } else {
      revDob.textContent = '-';
    }

    // Avatar Check
    if (profileImageBase64) {
      revAvatar.src = profileImageBase64;
    } else {
      // Default SVG-based placeholder image representation
      revAvatar.src = `data:image/svg+xml;utf8,<svg viewBox="0 0 24 24" width="68" height="68" stroke="rgb(156, 163, 175)" stroke-width="1.5" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
    }

    // Address
    revStreet.textContent = streetInput.value || '-';
    revCity.textContent = cityInput.value || '-';
    revState.textContent = stateInput.value || '-';
    revZip.textContent = zipInput.value || '-';
    revCountry.textContent = countrySelect.value || '-';

    // Preferences
    revLinkedin.textContent = linkedinInput.value || 'Not provided';
    revGithub.textContent = githubInput.value || 'Not provided';
    
    const selectedMode = form.querySelector('input[name="notificationMode"]:checked');
    revNotifications.textContent = selectedMode ? selectedMode.value : 'Email';
    
    const isSubscribed = document.getElementById('newsletter').checked;
    revNewsletter.textContent = isSubscribed ? 'Yes' : 'No';
  }

  // --- Step Nav Controller ---
  function updateStepperUI() {
    stepItems.forEach(item => {
      const stepIdx = parseInt(item.getAttribute('data-step'));
      item.classList.remove('active', 'completed');
      
      if (stepIdx === currentStep) {
        item.classList.add('active');
      } else if (stepIdx < currentStep) {
        item.classList.add('completed');
      }
    });

    stepConnectors.forEach((conn, index) => {
      if (index < currentStep - 1) {
        conn.classList.add('filled');
      } else {
        conn.classList.remove('filled');
      }
    });

    // Handle back button display
    if (currentStep === 1) {
      prevBtn.classList.add('hidden');
    } else {
      prevBtn.classList.remove('hidden');
    }

    // Handle next button description
    if (currentStep === totalSteps) {
      nextBtn.querySelector('span').textContent = 'Confirm & Submit';
      nextBtn.classList.add('btn-success');
    } else {
      nextBtn.querySelector('span').textContent = 'Next Step';
      nextBtn.classList.remove('btn-success');
    }
  }

  function showPanel(step) {
    stepPanels.forEach(panel => {
      if (parseInt(panel.getAttribute('data-step')) === step) {
        panel.classList.add('active');
      } else {
        panel.classList.remove('active');
      }
    });
  }

  function goToStep(step) {
    if (step < 1 || step > totalSteps) return;
    
    // Jump back logic is always allowed (e.g. from Review edit buttons)
    if (step < currentStep) {
      currentStep = step;
      showPanel(currentStep);
      updateStepperUI();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }

    // Forward direction validation check
    if (isStepValid(currentStep)) {
      currentStep = step;
      if (currentStep === totalSteps) {
        populateReviewPanel();
      }
      showPanel(currentStep);
      updateStepperUI();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  // --- Button Listeners ---
  nextBtn.addEventListener('click', () => {
    if (currentStep === totalSteps) {
      // Complete Registration action
      submitRegistration();
    } else {
      goToStep(currentStep + 1);
    }
  });

  prevBtn.addEventListener('click', () => {
    goToStep(currentStep - 1);
  });

  // Edit buttons in step 4 review list
  document.querySelectorAll('.btn-edit').forEach(btn => {
    btn.addEventListener('click', () => {
      const targetStep = parseInt(btn.getAttribute('data-target-step'));
      goToStep(targetStep);
    });
  });

  // Click direct stepper circle (only allowed if navigating back, or if preceding steps are valid)
  stepItems.forEach(item => {
    item.addEventListener('click', () => {
      const targetStep = parseInt(item.getAttribute('data-step'));
      if (targetStep < currentStep) {
        goToStep(targetStep);
      } else if (targetStep > currentStep) {
        // Evaluate incrementally
        let stepCursor = currentStep;
        while (stepCursor < targetStep) {
          if (!isStepValid(stepCursor)) break;
          stepCursor++;
        }
        if (stepCursor === targetStep) {
          goToStep(targetStep);
        }
      }
    });
  });

  // --- Submit Registration Implementation ---
  function submitRegistration() {
    // Double-check validations
    if (!isStepValid(1) || !isStepValid(2) || !isStepValid(3)) {
      // Revert to first invalid step
      if (!isStepValid(1)) goToStep(1);
      else if (!isStepValid(2)) goToStep(2);
      else if (!isStepValid(3)) goToStep(3);
      return;
    }

    // Generate random reference registration ID
    const randomId = 'REG-' + Math.floor(100000 + Math.random() * 900000);
    refNumber.textContent = randomId;

    // Trigger Success Screen transitions
    form.classList.add('hidden');
    document.querySelector('.stepper').classList.add('hidden');
    document.querySelector('.step-subtitle').classList.add('hidden');
    successPanel.classList.remove('hidden');

    // Smooth scroll success panel
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Add custom celebratory confetti element dynamically
    createConfettiEffect();
  }

  // --- Confetti celebration effect ---
  function createConfettiEffect() {
    const confettiCount = 80;
    const colors = ['#8B5CF6', '#EC4899', '#3B82F6', '#10B981', '#F59E0B'];
    
    for (let i = 0; i < confettiCount; i++) {
      const confetti = document.createElement('div');
      confetti.style.position = 'fixed';
      confetti.style.width = Math.random() * 8 + 6 + 'px';
      confetti.style.height = Math.random() * 12 + 6 + 'px';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.left = Math.random() * 100 + 'vw';
      confetti.style.top = -20 + 'px';
      confetti.style.borderRadius = '2px';
      confetti.style.opacity = Math.random() * 0.7 + 0.3;
      confetti.style.zIndex = '9999';
      
      const angle = Math.random() * 360;
      const rotationSpeed = Math.random() * 10 + 5;
      
      confetti.style.transform = `rotate(${angle}deg)`;
      document.body.appendChild(confetti);

      const animation = confetti.animate([
        { transform: `translate3d(0, 0, 0) rotate(${angle}deg)`, opacity: confetti.style.opacity },
        { transform: `translate3d(${(Math.random() - 0.5) * 200}px, 105vh, 0) rotate(${angle + 360 + Math.random() * 360}deg)`, opacity: 0 }
      ], {
        duration: Math.random() * 2000 + 2000,
        easing: 'cubic-bezier(0.1, 0.8, 0.3, 1)',
        delay: Math.random() * 500
      });

      animation.onfinish = () => {
        confetti.remove();
      };
    }
  }

  // --- Reset Form Handler ---
  resetBtn.addEventListener('click', () => {
    // Clear inputs
    form.reset();
    
    // Reset file upload state
    profileImageBase64 = '';
    imgPreview.src = '';
    imgPreview.classList.add('hidden');
    placeholder.classList.remove('hidden');
    
    // Clear validation borders/errors
    form.querySelectorAll('.form-group').forEach(group => {
      group.classList.remove('invalid');
    });
    form.querySelectorAll('.error-msg').forEach(msg => {
      msg.textContent = '';
    });
    
    // Show form structure again
    form.classList.remove('hidden');
    document.querySelector('.stepper').classList.remove('hidden');
    successPanel.classList.add('hidden');
    
    // Revert steps state
    currentStep = 1;
    showPanel(1);
    updateStepperUI();
  });
});
