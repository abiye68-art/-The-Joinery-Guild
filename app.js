document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const gridContainer = document.getElementById('directoryGrid');
    const searchInput = document.getElementById('searchInput');
    const searchBtn = document.getElementById('searchBtn');
    const filterPills = document.querySelectorAll('.pill');

    // State
    let directoryData = window.directoryDataRaw || [];

    // Initial Render
    if (directoryData.length > 0) {
        renderGrid(directoryData);
    } else {
        gridContainer.innerHTML = '<p style="color:red">Failed to load directory data.</p>';
    }

    // Render Grid
    function renderGrid(data) {
        gridContainer.innerHTML = ''; // clear current

        if(data.length === 0) {
            gridContainer.innerHTML = '<p>No highly-rated professionals found matching your search.</p>';
            return;
        }

        data.forEach(biz => {
            const card = document.createElement('div');
            card.className = 'business-card';

            const specialtiesHtml = biz.specialties.map(spec => `<span class="spec-tag" onclick="triggerSearch('${spec}')" style="cursor:pointer; border-bottom: 1px dashed rgba(255,255,255,0.3)" title="Filter by ${spec}">${spec}</span>`).join('');
            
            const badgeHtml = biz.premium ? `<div class="premium-badge">Featured Partner</div>` : '';

            card.innerHTML = `
                <div class="card-img-container" style="cursor:pointer" onclick="openLeadGenModal('${biz.name.replace(/'/g, "\\'")}')" title="Request Quote">
                    <img src="${biz.image}" alt="${biz.name}">
                    ${badgeHtml}
                </div>
                <div class="card-content">
                    <div class="rating">
                        ★ ${biz.rating} <span style="color: #666">(${biz.reviews} reviews)</span>
                    </div>
                    <h3>${biz.name}</h3>
                    <div class="location">${biz.location}</div>
                    <p class="description">${biz.description}</p>
                    <div class="specialties">
                        ${specialtiesHtml}
                    </div>
                    <button class="btn btn-outline card-action" onclick="openLeadGenModal('${biz.name.replace(/'/g, "\\'")}')">Request Quote</button>
                </div>
            `;
            gridContainer.appendChild(card);
        });
    }

    // Search functionality
    window.performSearch = function() {
        const rawQuery = searchInput.value.toLowerCase().trim();
        
        // Split by spaces or commas, ignore words smaller than 3 letters
        const queryTerms = rawQuery.split(/[\s,]+/).filter(t => t.length >= 3);
        
        const filtered = directoryData.filter(biz => {
            const bizText = (biz.name + " " + biz.description + " " + biz.specialties.join(" ")).toLowerCase();
            
            // Match exact phrase first
            if (bizText.includes(rawQuery)) return true;
            
            // If they typed multiple words (e.g. "kitchen, wardrobe")
            // Show the business if it matches ANY of the meaningful words (OR logic)
            if (queryTerms.length > 0) {
                return queryTerms.some(term => bizText.includes(term));
            }
            return false;
        });
        
        renderGrid(filtered);
        
        // Ensure user scrolls down to see the results after searching
        document.getElementById('directory').scrollIntoView({ behavior: 'smooth' });
    }

    // Global trigger for specialty pill tags inside cards
    window.triggerSearch = function(term) {
        searchInput.value = term;
        performSearch();
    };

    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keyup', (e) => {
        if(e.key === 'Enter') performSearch();
    });

    // Filter pills
    filterPills.forEach(pill => {
        pill.addEventListener('click', () => {
            // Remove active from all
            filterPills.forEach(p => p.classList.remove('active'));
            // Add active to clicked
            pill.classList.add('active');

            const filterStr = pill.textContent;
            if(filterStr === 'All') {
                renderGrid(directoryData);
            } else {
                // Search by substring instead of exact match
                const query = filterStr.toLowerCase();
                const filtered = directoryData.filter(biz => 
                    biz.specialties.some(s => s.toLowerCase().includes(query)) ||
                    biz.description.toLowerCase().includes(query)
                );
                renderGrid(filtered);
            }
        });
    });

    // --- Modal Logic ---
    const leadModal = document.getElementById('leadModal');
    const standardsModal = document.getElementById('standardsModal');
    const partnerModal = document.getElementById('partnerModal');
    
    const modalBizName = document.getElementById('modalBizName');
    const leadForm = document.getElementById('leadForm');
    const successMessage = document.getElementById('successMessage');

    // Open Functions
    window.openLeadGenModal = function(bizName) {
        modalBizName.textContent = `Quote: ${bizName}`;
        document.getElementById('leadJoiner').value = bizName;
        leadModal.classList.add('active');
        leadForm.style.display = 'flex';
        successMessage.classList.add('hidden');
        leadForm.reset();
    }
    window.openStandardsModal = function() { standardsModal.classList.add('active'); }
    window.openPartnerModal = function() { partnerModal.classList.add('active'); }

    // Universal Close Actions
    document.querySelectorAll('.close-modal, .close-modal-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal-overlay').classList.remove('active');
        });
    });

    // Close modal if clicking outside the box
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
        overlay.addEventListener('click', function(e) {
            if(e.target === this) {
                this.classList.remove('active');
            }
        });
    });

    // Lead Form Submit
    leadForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const submitBtn = document.getElementById('submitLeadBtn');
        const originalText = submitBtn.textContent;
        submitBtn.textContent = "Sending...";
        submitBtn.disabled = true;

        const payload = {
            _subject: `New Directory Lead for ${document.getElementById('leadJoiner').value}!`,
            joiner_requested: document.getElementById('leadJoiner').value,
            client_name: document.getElementById('leadName').value,
            client_email: document.getElementById('leadEmail').value,
            client_phone: document.getElementById('leadPhone').value,
            project_description: document.getElementById('leadProject').value,
        };

        fetch("https://formsubmit.co/ajax/abiye68@gmail.com", {
            method: "POST",
            headers: { 
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(payload)
        })
        .then(response => response.json())
        .then(data => {
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            
            leadForm.style.display = 'none';
            successMessage.classList.remove('hidden');
            
            // Auto close after showing success
            setTimeout(() => {
                leadModal.classList.remove('active');
            }, 3000);
        })
        .catch(error => {
            console.error("Error sending lead:", error);
            submitBtn.textContent = originalText;
            submitBtn.disabled = false;
            alert("Sorry! There was an error sending your quote request. Please check your connection.");
        });
    });
});
