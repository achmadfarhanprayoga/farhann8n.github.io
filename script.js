document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('media-form');
    const judulInput = document.getElementById('judul');
    const pelajaranInput = document.getElementById('pelajaran');
    const halamanSelect = document.getElementById('jumlah-halaman');
    const webhookUrlInput = document.getElementById('webhook-url');
    const toggleWebhookBtn = document.getElementById('toggle-webhook-btn');
    const webhookConfigPanel = document.getElementById('webhook-config-panel');
    const submitBtn = document.getElementById('submit-btn');
    
    const successModal = document.getElementById('success-modal');
    const modalMessage = document.getElementById('modal-message');
    const modalTitle = successModal.querySelector('.modal-title');
    const closeModalBtn = document.getElementById('close-modal-btn');

    // Helper to check if a string is a valid HTTP/HTTPS URL
    const isValidUrl = (string) => {
        try {
            const url = new URL(string);
            return url.protocol === 'http:' || url.protocol === 'https:';
        } catch (_) {
            return false;
        }
    };

    // Toggle Webhook Accordion
    const toggleWebhookPanel = () => {
        const isOpen = webhookConfigPanel.classList.toggle('is-open');
        toggleWebhookBtn.classList.toggle('is-open', isOpen);
        toggleWebhookBtn.setAttribute('aria-expanded', isOpen);
    };

    toggleWebhookBtn.addEventListener('click', toggleWebhookPanel);

    // Load Webhook URL from localStorage or set default
    const defaultWebhookUrl = 'https://expomatika.web.id/webhook/b2366754-35d3-4242-b6a2-6d48ac8930ea';
    const savedWebhookUrl = localStorage.getItem('n8n_webhook_url');
    if (savedWebhookUrl) {
        webhookUrlInput.value = savedWebhookUrl;
    } else {
        webhookUrlInput.value = defaultWebhookUrl;
        localStorage.setItem('n8n_webhook_url', defaultWebhookUrl);
    }

    // Save Webhook URL on input changes
    webhookUrlInput.addEventListener('input', () => {
        const urlValue = webhookUrlInput.value.trim();
        validateField(webhookUrlInput, 'webhook-error', isValidUrl);
        if (isValidUrl(urlValue)) {
            localStorage.setItem('n8n_webhook_url', urlValue);
        }
    });

    // Validation helper function
    const validateField = (input, errorId, customValidation = null) => {
        const formGroup = input.closest('.form-group');
        let isValid = true;

        if (input.required && !input.value.trim()) {
            isValid = false;
        } else if (customValidation && !customValidation(input.value.trim())) {
            isValid = false;
        }

        if (!isValid) {
            formGroup.classList.add('has-error');
        } else {
            formGroup.classList.remove('has-error');
        }

        return isValid;
    };

    // Real-time validation listeners
    judulInput.addEventListener('input', () => {
        validateField(judulInput, 'judul-error');
    });

    pelajaranInput.addEventListener('input', () => {
        validateField(pelajaranInput, 'pelajaran-error');
    });

    halamanSelect.addEventListener('change', () => {
        validateField(halamanSelect, 'halaman-error');
    });

    // Modal status setter (for dynamic success / error styling)
    const setModalStatus = (isSuccess, title, message) => {
        const iconDiv = successModal.querySelector('.modal-icon-success, .modal-icon-error');
        if (iconDiv) {
            if (isSuccess) {
                iconDiv.className = 'modal-icon-success';
                iconDiv.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                `;
            } else {
                iconDiv.className = 'modal-icon-error';
                iconDiv.innerHTML = `
                    <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18"></line>
                        <line x1="6" y1="6" x2="18" y2="18"></line>
                    </svg>
                `;
            }
        }
        modalTitle.textContent = title;
        modalMessage.innerHTML = message;
    };

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate all fields
        const isWebhookValid = validateField(webhookUrlInput, 'webhook-error', isValidUrl);
        const isJudulValid = validateField(judulInput, 'judul-error');
        const isPelajaranValid = validateField(pelajaranInput, 'pelajaran-error');
        const isHalamanValid = validateField(halamanSelect, 'halaman-error');

        if (isWebhookValid && isJudulValid && isPelajaranValid && isHalamanValid) {
            const webhookUrl = webhookUrlInput.value.trim();
            const judul = judulInput.value.trim();
            const pelajaran = pelajaranInput.value.trim();
            const halaman = halamanSelect.value;

            // Set loading state
            submitBtn.classList.add('is-loading');
            submitBtn.disabled = true;

            // Prepare payload
            const payload = {
                judul: judul,
                pelajaran: pelajaran,
                halaman: parseInt(halaman, 10),
                timestamp: new Date().toISOString()
            };

            // Send payload to n8n Webhook
            fetch(webhookUrl, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload)
            })
            .then(response => {
                if (response.ok) {
                    // Success modal content
                    setModalStatus(
                        true, 
                        'Permintaan Berhasil!', 
                        `Media pembelajaran dengan judul <br>
                        <strong>"${judul}"</strong> <br>
                        untuk mata pelajaran <strong>${pelajaran}</strong> <br>
                        sebanyak <strong>${halaman} Halaman</strong> berhasil dikirim ke webhook n8n!`
                    );
                    successModal.classList.add('is-open');
                    
                    // Reset fields except the webhook URL
                    judulInput.value = '';
                    pelajaranInput.value = '';
                    halamanSelect.value = '';
                    
                    // Remove any potential lingering validation styles
                    document.querySelectorAll('.form-group').forEach(group => {
                        group.classList.remove('has-error');
                    });
                } else {
                    throw new Error(`Server returned status: ${response.status} ${response.statusText}`);
                }
            })
            .catch(error => {
                console.error('Error posting to n8n webhook:', error);
                // Error modal content
                setModalStatus(
                    false, 
                    'Terjadi Kesalahan!', 
                    `Gagal mengirim data ke n8n webhook.<br>
                     <span style="font-size: 0.85rem; color: var(--neutral-500); margin-top: 8px; display: block;">Detail: ${error.message || error}</span><br>
                     Pastikan URL webhook n8n Anda valid, aktif, dan menerima request POST.`
                );
                successModal.classList.add('is-open');
            })
            .finally(() => {
                // Remove loading state
                submitBtn.classList.remove('is-loading');
                submitBtn.disabled = false;
            });
        } else {
            // Focus on the first invalid field
            if (!isWebhookValid) {
                if (!webhookConfigPanel.classList.contains('is-open')) {
                    toggleWebhookPanel();
                }
                webhookUrlInput.focus();
            } else if (!isJudulValid) {
                judulInput.focus();
            } else if (!isPelajaranValid) {
                pelajaranInput.focus();
            } else if (!isHalamanValid) {
                halamanSelect.focus();
            }
        }
    });

    const hideSuccessModal = () => {
        successModal.classList.remove('is-open');
    };

    // Modal Events
    closeModalBtn.addEventListener('click', hideSuccessModal);

    // Close on click outside modal card
    successModal.addEventListener('click', (e) => {
        if (e.target === successModal) {
            hideSuccessModal();
        }
    });

    // Close on Escape key press
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && successModal.classList.contains('is-open')) {
            hideSuccessModal();
        }
    });
});
