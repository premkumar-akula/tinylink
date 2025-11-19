class TinyLinkApp {
    constructor() {
        this.baseUrl = window.location.origin;
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadLinks();
        this.addSearchFunctionality(); // Initialize search
    }

    bindEvents() {
        const form = document.getElementById('linkForm');
        if (form) {
            form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createLink();
            });
        }
    }

    // Add search functionality
    addSearchFunctionality() {
        const searchInput = document.getElementById('searchInput');
        if (searchInput) {
            searchInput.addEventListener('input', (e) => {
                this.filterLinks(e.target.value);
            });
        }
    }

    filterLinks(searchTerm) {
        const rows = document.querySelectorAll('#linksTableBody tr');
        const lowerSearchTerm = searchTerm.toLowerCase();
        
        rows.forEach(row => {
            const code = row.cells[0].textContent.toLowerCase();
            const url = row.cells[1].textContent.toLowerCase();
            
            if (code.includes(lowerSearchTerm) || url.includes(lowerSearchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    }

    async createLink() {
        const originalUrl = document.getElementById('originalUrl').value;
        const customCode = document.getElementById('customCode').value;
        const submitBtn = document.querySelector('#linkForm button');
        const messageDiv = document.getElementById('formMessage');

        // Reset message
        messageDiv.className = '';
        messageDiv.textContent = '';
        submitBtn.disabled = true;
        submitBtn.textContent = 'Shortening...';

        try {
            const response = await fetch('/api/links', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    original_url: originalUrl,
                    custom_code: customCode || undefined
                })
            });

            const data = await response.json();

            if (response.ok) {
                messageDiv.className = 'message success';
                messageDiv.innerHTML = `
                    ✅ Short URL created: 
                    <a href="${this.baseUrl}/${data.short_code}" target="_blank">
                        ${this.baseUrl}/${data.short_code}
                    </a>
                    <button onclick="app.copyToClipboard('${this.baseUrl}/${data.short_code}')" style="margin-left: 10px; padding: 2px 8px; font-size: 12px;">
                        Copy
                    </button>
                `;
                document.getElementById('linkForm').reset();
                this.loadLinks();
            } else {
                throw new Error(data.error || 'Failed to create link');
            }
        } catch (error) {
            messageDiv.className = 'message error';
            messageDiv.textContent = error.message;
        } finally {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Shorten URL';
        }
    }

    async loadLinks() {
        const loadingMessage = document.getElementById('loadingMessage');
        const emptyMessage = document.getElementById('emptyMessage');
        const errorMessage = document.getElementById('errorMessage');
        const table = document.getElementById('linksTable');
        const tableBody = document.getElementById('linksTableBody');

        if (!loadingMessage) return;

        loadingMessage.classList.remove('hidden');
        emptyMessage.classList.add('hidden');
        errorMessage.classList.add('hidden');
        if (table) table.classList.add('hidden');

        try {
            const response = await fetch('/api/links');
            if (!response.ok) throw new Error('Failed to load links');
            
            const links = await response.json();

            if (links.length === 0) {
                emptyMessage.classList.remove('hidden');
                return;
            }

            if (tableBody) {
                tableBody.innerHTML = '';
                links.forEach(link => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>
                            <a href="/code/${link.short_code}" target="_blank">${link.short_code}</a>
                        </td>
                        <td class="url-cell" title="${link.original_url}">${link.original_url}</td>
                        <td>${link.click_count}</td>
                        <td>${link.last_clicked ? new Date(link.last_clicked).toLocaleString() : 'Never'}</td>
                        <td class="actions-cell">
                            <button class="btn-secondary" onclick="app.copyToClipboard('${this.baseUrl}/${link.short_code}')">
                                Copy
                            </button>
                            <button class="btn-danger" onclick="app.deleteLink('${link.short_code}')">
                                Delete
                            </button>
                        </td>
                    `;
                    tableBody.appendChild(row);
                });

                table.classList.remove('hidden');
            }
        } catch (error) {
            if (errorMessage) {
                errorMessage.textContent = 'Error loading links: ' + error.message;
                errorMessage.classList.remove('hidden');
            }
        } finally {
            loadingMessage.classList.add('hidden');
        }
    }

    async deleteLink(shortCode) {
        if (!confirm('Are you sure you want to delete this link?')) return;

        try {
            const response = await fetch(`/api/links/${shortCode}`, {
                method: 'DELETE'
            });

            if (response.ok) {
                this.loadLinks();
            } else {
                const data = await response.json();
                throw new Error(data.error || 'Failed to delete link');
            }
        } catch (error) {
            alert('Error deleting link: ' + error.message);
        }
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            alert('Copied to clipboard: ' + text);
        } catch (error) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            alert('Copied to clipboard: ' + text);
        }
    }
}

// Initialize app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new TinyLinkApp();
});