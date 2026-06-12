document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('media-form');
    const judulInput = document.getElementById('judul');
    const pelajaranInput = document.getElementById('pelajaran');
    const halamanSelect = document.getElementById('jumlah-halaman');
    
    const successModal = document.getElementById('success-modal');
    const modalMessage = document.getElementById('modal-message');
    const closeModalBtn = document.getElementById('close-modal-btn');

    // Validation helper function
    const validateField = (input, errorId, customValidation = null) => {
        const formGroup = input.closest('.form-group');
        let isValid = true;

        if (input.required && !input.value.trim()) {
            isValid = false;
        } else if (customValidation && !customValidation(input.value)) {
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

    // Form Submission
    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Validate all fields
        const isJudulValid = validateField(judulInput, 'judul-error');
        const isPelajaranValid = validateField(pelajaranInput, 'pelajaran-error');
        const isHalamanValid = validateField(halamanSelect, 'halaman-error');

        if (isJudulValid && isPelajaranValid && isHalamanValid) {
            const judul = judulInput.value.trim();
            const pelajaran = pelajaranInput.value.trim();
            const halaman = halamanSelect.value;

            // Display success modal
            showSuccessModal(judul, pelajaran, halaman);
            
            // Reset the form
            form.reset();
            
            // Remove any potential lingering validation styles
            document.querySelectorAll('.form-group').forEach(group => {
                group.classList.remove('has-error');
            });
        } else {
            // Focus on the first invalid field
            if (!isJudulValid) {
                judulInput.focus();
            } else if (!isPelajaranValid) {
                pelajaranInput.focus();
            } else if (!isHalamanValid) {
                halamanSelect.focus();
            }
        }
    });

    // Modal Control Functions
    const showSuccessModal = (judul, pelajaran, halaman) => {
        modalMessage.innerHTML = `
            Media pembelajaran dengan judul <br>
            <strong>"${judul}"</strong> <br>
            untuk mata pelajaran <strong>${pelajaran}</strong> <br>
            sebanyak <strong>${halaman} Halaman</strong> sedang diproses oleh AI kami!
        `;
        successModal.classList.add('is-open');
    };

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
