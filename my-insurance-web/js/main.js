// d:\Soheily Creations\App\Insurance agent\my-insurance-web\js\main.js
document.addEventListener('DOMContentLoaded', () => {

    // --- User Facing Form ---
    const leadForm = document.getElementById('lead-form');
    if (leadForm) {
        leadForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const submitBtn = document.getElementById('submit-btn');
            const originalText = submitBtn.innerHTML;

            const name = document.getElementById('name').value;
            const phone = document.getElementById('phone').value;
            const age = document.getElementById('age').value;
            const job = document.getElementById('job').value;
            const planCheckboxes = Array.from(document.querySelectorAll('input[name="plans"]:checked'));
            const selectedPlans = planCheckboxes.map(cb => cb.value);
            const planError = document.getElementById('plan-error');

            if (selectedPlans.length === 0) {
                if (planError) planError.classList.remove('hidden');
                showNotification('Please select at least one plan.', 'error');
                return;
            } else {
                if (planError) planError.classList.add('hidden');
            }

            const plan = selectedPlans.join(', ');

            // Simple validation and UI feedback
            if (!name || !phone || !age || !job) {
                showNotification('Please fill all text fields.', 'error');
                return;
            }

            submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin mr-2"></i> Submitting...';
            submitBtn.disabled = true;

            try {
                await db.leads.add({
                    name,
                    phone,
                    age,
                    job,
                    plan,
                    timestamp: new Date().toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })
                });

                showNotification('Request submitted successfully! We will contact you soon.', 'success');
                leadForm.reset();
            } catch (err) {
                console.error("Failed to add lead:", err);
                showNotification('Something went wrong. Please try again.', 'error');
            } finally {
                submitBtn.innerHTML = originalText;
                submitBtn.disabled = false;
            }
        });
    }

    // --- Admin Dashboard ---
    const leadsTableBody = document.getElementById('leads-tbody');
    if (leadsTableBody) {
        loadLeads();
    }
});

// Admin Function to load leads
async function loadLeads() {
    try {
        const leads = await db.leads.toArray();
        const tbody = document.getElementById('leads-tbody');
        const countSpan = document.getElementById('total-leads');

        tbody.innerHTML = '';
        if (countSpan) countSpan.textContent = leads.length;

        if (leads.length === 0) {
            tbody.innerHTML = `<tr><td colspan="7" class="px-6 py-8 text-center text-gray-500">No leads found yet.</td></tr>`;
            return;
        }

        // Reverse to show newest first
        leads.reverse().forEach(lead => {
            const tr = document.createElement('tr');
            tr.className = "hover:bg-slate-50 transition-colors border-b border-gray-100 last:border-0";
            tr.innerHTML = `
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-800">${lead.name}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600"><a href="tel:${lead.phone}" class="text-primary hover:underline"><i class="fa-solid fa-phone text-xs mr-1"></i>${lead.phone}</a></td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-600">${lead.age}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${lead.job || '-'}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm"><span class="bg-red-50 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">${lead.plan}</span></td>
                <td class="px-6 py-4 whitespace-nowrap text-sm text-slate-500">${lead.timestamp}</td>
                <td class="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <button onclick="deleteLead(${lead.id})" class="text-red-500 hover:text-red-700 hover:bg-red-50 p-2 rounded-lg transition-colors" title="Delete Lead">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(tr);
        });
    } catch (err) {
        console.error("Failed to load leads:", err);
    }
}

// Admin Function to delete lead
async function deleteLead(id) {
    if (confirm('Are you certain you want to delete this lead?')) {
        try {
            await db.leads.delete(id);
            loadLeads(); // refresh
            showNotification('Lead deleted successfully.', 'success');
        } catch (err) {
            console.error("Error deleting lead:", err);
            showNotification('Failed to delete lead.', 'error');
        }
    }
}

// Toast Notification System
function showNotification(message, type = 'success') {
    const toast = document.createElement('div');
    const bgColor = type === 'success' ? 'bg-emerald-500' : 'bg-red-500';
    const icon = type === 'success' ? 'fa-check-circle' : 'fa-circle-exclamation';

    toast.className = `fixed bottom-5 right-5 ${bgColor} text-white px-6 py-4 rounded-xl shadow-2xl flex items-center gap-3 transform translate-y-20 opacity-0 transition-all duration-300 z-50`;
    toast.innerHTML = `<i class="fa-solid ${icon} text-xl"></i> <span class="font-medium">${message}</span>`;

    document.body.appendChild(toast);

    setTimeout(() => {
        toast.classList.remove('translate-y-20', 'opacity-0');
    }, 10);

    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Plan Selector Wizard logic
function preSelectPlan(planName) {
    const checkboxes = document.querySelectorAll('input[name="plans"]');
    if (checkboxes.length > 0) {
        checkboxes.forEach(cb => {
            if (cb.value.includes(planName) || planName.includes(cb.value)) {
                cb.checked = true;
            }
        });
        document.getElementById('get-started').scrollIntoView({ behavior: 'smooth' });

        const formBlock = document.getElementById('plan-selection-group');
        if (formBlock) {
            formBlock.classList.add('ring-4', 'ring-primary/50', 'rounded-xl', 'transition-all');
            setTimeout(() => formBlock.classList.remove('ring-4', 'ring-primary/50'), 1500);
        }
    }
}

// Testimonial Slider Logic
document.addEventListener('DOMContentLoaded', () => {
    const dots = document.querySelectorAll('.slider-dot');
    if (!dots.length) return;

    let currentIndex = 1;
    const totalSlides = 5;
    const quoteEl = document.getElementById('testi-quote');
    const authorEl = document.getElementById('testi-author');

    function showSlide(index) {
        // Handle dot styling
        dots.forEach(dot => {
            dot.classList.remove('bg-primary');
            dot.classList.add('bg-slate-200');
        });
        const currentDot = document.querySelector(`.slider-dot[data-index="${index}"]`);
        if (currentDot) {
            currentDot.classList.remove('bg-slate-200');
            currentDot.classList.add('bg-primary');
        }

        // Fade out
        quoteEl.style.opacity = '0';
        authorEl.style.opacity = '0';

        setTimeout(() => {
            // Update i18n keys
            const prefix = index === 1 ? 'testi' : `testi_${index}`;
            quoteEl.setAttribute('data-i18n', `${prefix}_quote`);
            authorEl.setAttribute('data-i18n', `${prefix}_author`);

            // Retranslate
            if (typeof setLanguage === 'function') {
                setLanguage(localStorage.getItem('app_lang') || 'en');
            }

            // Fade in
            quoteEl.style.opacity = '1';
            authorEl.style.opacity = '1';
        }, 300); // Wait for fade out
    }

    // Auto sliding
    const autoSlide = setInterval(() => {
        currentIndex++;
        if (currentIndex > totalSlides) currentIndex = 1;
        showSlide(currentIndex);
    }, 6000);

    // Manual sliding
    dots.forEach(dot => {
        dot.addEventListener('click', (e) => {
            currentIndex = parseInt(e.target.getAttribute('data-index'));
            showSlide(currentIndex);
        });
    });
});

// Interactive Hero Animation
document.addEventListener('DOMContentLoaded', () => {
    const heroSection = document.getElementById('hero-section');
    const heroGlow = document.getElementById('hero-glow');
    const heroGraphic = document.getElementById('hero-graphic');

    if (!heroSection) return;

    heroSection.addEventListener('mousemove', (e) => {
        // 1. Move the glow orb
        if (heroGlow) {
            const rect = heroSection.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            heroGlow.style.left = `${x}px`;
            heroGlow.style.top = `${y}px`;
            heroGlow.style.opacity = '1';
        }

        // 2. 3D Tilt Effect on graphic
        if (heroGraphic) {
            const windowWidth = window.innerWidth;
            const windowHeight = window.innerHeight;

            // Calculate tilt amount based on mouse position relative to center
            const mouseX = e.clientX / windowWidth - 0.5;
            const mouseY = e.clientY / windowHeight - 0.5;

            // Adjust multiplier for stronger/weaker effect
            const rotateX = mouseY * -20;
            const rotateY = mouseX * 20;

            heroGraphic.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        }
    });

    heroSection.addEventListener('mouseleave', () => {
        // Reset properties on mouse leave
        if (heroGlow) {
            heroGlow.style.opacity = '0';
        }
        if (heroGraphic) {
            heroGraphic.style.transform = `rotateX(0deg) rotateY(0deg)`;
        }
    });
});
