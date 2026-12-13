/**
 * HANSAI LOGISTICS & TRUCKING — Inquiry & Quotation Form Handler
 * Validates all fields and integrates with a configured backend/email endpoint.
 * Never simulates a fake submission when no backend endpoint is configured.
 */

window.HANSAI_FORM_CONFIG = window.HANSAI_FORM_CONFIG || {
  // Set your live Formspree / backend API URL here when deployed, e.g.:
  // endpoint: 'https://formspree.io/f/your-form-id'
  endpoint: '',
  // Optional corporate recipient placeholder for mailto handoff
  corporateEmailPlaceholder: ''
};

function validateEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

function validatePhone(value) {
  const digits = value.replace(/[^0-9]/g, '');
  return digits.length >= 8 && digits.length <= 16;
}

function initForms() {
  const forms = document.querySelectorAll('[data-hansai-form]');
  if (!forms.length) return;

  forms.forEach((form) => {
    const statusBox = form.querySelector('[data-form-status]');
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent.trim() : 'Submit Inquiry';

    function clearFieldErrors() {
      form.querySelectorAll('.corporate-input').forEach((input) => {
        input.classList.remove('is-invalid');
      });
      form.querySelectorAll('[data-field-error]').forEach((errEl) => {
        errEl.textContent = '';
        errEl.classList.add('hidden');
      });
    }

    function setFieldError(input, message) {
      input.classList.add('is-invalid');
      const wrap = input.closest('[data-field-wrap]');
      if (!wrap) return;
      const errEl = wrap.querySelector('[data-field-error]');
      if (errEl) {
        errEl.textContent = message;
        errEl.classList.remove('hidden');
      }
    }

    function showStatus(type, title, bodyHtml) {
      if (!statusBox) return;
      statusBox.classList.remove(
        'hidden',
        'bg-emerald-50',
        'border-emerald-300',
        'text-emerald-900',
        'bg-red-50',
        'border-red-300',
        'text-red-900',
        'bg-amber-50',
        'border-amber-300',
        'text-amber-950'
      );

      if (type === 'success') {
        statusBox.classList.add('bg-emerald-50', 'border-emerald-300', 'text-emerald-900');
      } else if (type === 'error') {
        statusBox.classList.add('bg-red-50', 'border-red-300', 'text-red-900');
      } else {
        statusBox.classList.add('bg-amber-50', 'border-amber-300', 'text-amber-950');
      }

      statusBox.innerHTML = `
        <p class="font-semibold text-sm">${title}</p>
        <div class="mt-1 text-xs sm:text-sm leading-relaxed">${bodyHtml}</div>
      `;
      statusBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    // Live clear on input
    form.querySelectorAll('.corporate-input').forEach((input) => {
      input.addEventListener('input', () => {
        input.classList.remove('is-invalid');
        const wrap = input.closest('[data-field-wrap]');
        const errEl = wrap ? wrap.querySelector('[data-field-error]') : null;
        if (errEl) {
          errEl.textContent = '';
          errEl.classList.add('hidden');
        }
      });
    });

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      clearFieldErrors();

      let isValid = true;
      const inputs = Array.from(form.querySelectorAll('.corporate-input'));

      inputs.forEach((input) => {
        const val = input.value.trim();
        const isRequired = input.hasAttribute('required');
        const label = input.getAttribute('data-label') || input.name || 'This field';

        if (isRequired && !val) {
          setFieldError(input, `${label} is required.`);
          isValid = false;
          return;
        }

        if (val && input.type === 'email' && !validateEmail(val)) {
          setFieldError(input, 'Please enter a valid corporate or business email address.');
          isValid = false;
          return;
        }

        if (val && input.type === 'tel' && !validatePhone(val)) {
          setFieldError(input, 'Please enter a valid telephone or WhatsApp number (8–16 digits).');
          isValid = false;
        }
      });

      if (!isValid) {
        showStatus(
          'error',
          'Please review the highlighted fields',
          'Required quotation or contact information is missing or formatted incorrectly.'
        );
        return;
      }

      const formData = new FormData(form);
      const payload = Object.fromEntries(formData.entries());
      const configuredEndpoint =
        (form.getAttribute('data-endpoint') || '').trim() ||
        (window.HANSAI_FORM_CONFIG.endpoint || '').trim();

      if (!configuredEndpoint) {
        // Honest unconfigured-backend state: never simulate a false submission
        const summaryLines = Object.entries(payload)
          .filter(([, v]) => String(v).trim() !== '')
          .map(([k, v]) => `${k.replace(/_/g, ' ').toUpperCase()}: ${v}`)
          .join('\n');

        showStatus(
          'config',
          'Inquiry Validated — Email / Backend Integration Required',
          `Your inquiry details passed validation, but no live backend or email service endpoint is configured on this static deployment yet. Configure <code>HANSAI_FORM_CONFIG.endpoint</code> in <code>assets/js/forms.js</code> (or <code>data-endpoint</code> on the form) to enable automated submission.
          <div class="mt-3 flex flex-wrap gap-2">
            <button type="button" id="copy-inquiry-btn" class="px-3 py-1.5 bg-[#0B2342] text-white text-xs font-semibold hover:bg-[#155AA8] transition-colors">Copy Validated Inquiry Summary</button>
          </div>`
        );

        const copyBtn = statusBox.querySelector('#copy-inquiry-btn');
        if (copyBtn && navigator.clipboard) {
          copyBtn.addEventListener('click', async () => {
            try {
              await navigator.clipboard.writeText(summaryLines);
              copyBtn.textContent = 'Inquiry Summary Copied';
            } catch (_) {
              copyBtn.textContent = 'Copy Unavailable in Browser';
            }
          });
        }
        return;
      }

      // Real submission to configured backend / email service
      try {
        if (submitBtn) {
          submitBtn.disabled = true;
          submitBtn.textContent = 'Sending Inquiry...';
        }

        const response = await fetch(configuredEndpoint, {
          method: 'POST',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(payload)
        });

        if (!response.ok) {
          throw new Error(`Submission returned HTTP ${response.status}`);
        }

        form.reset();
        showStatus(
          'success',
          'Inquiry Submitted Successfully',
          'Thank you for contacting HANSAI Logistics & Trucking. Our operations team has received your request.'
        );
      } catch (err) {
        showStatus(
          'error',
          'Submission Failed',
          `Unable to reach the configured inquiry endpoint (${err.message}). Please try again or contact our office directly once official contact details are published.`
        );
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = originalBtnText;
        }
      }
    });
  });
}

document.addEventListener('DOMContentLoaded', initForms);
