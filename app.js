class RGBExplorer {
    constructor() {
        this.TOTAL_COLORS = 256 * 256 * 256;
        this.COLORS_PER_PAGE = 256;
        this.TOTAL_PAGES = this.TOTAL_COLORS / this.COLORS_PER_PAGE;
        
        this.currentPage = 1;
        this.currentColorIndex = 0;
        this.palette = [];
        this.inputActive = false;
        
        this.elements = {
            prevBtn: document.getElementById('prevBtn'),
            nextBtn: document.getElementById('nextBtn'),
            pageInput: document.getElementById('pageInput'),
            goBtn: document.getElementById('goBtn'),
            pageInfo: document.getElementById('pageInfo'),
            colorGrid: document.getElementById('colorGrid'),
            currentColorPreview: document.getElementById('currentColorPreview'),
            currentRGB: document.getElementById('currentRGB'),
            currentHEX: document.getElementById('currentHEX'),
            currentIndex: document.getElementById('currentIndex'),
            copyRGB: document.getElementById('copyRGB'),
            copyHEX: document.getElementById('copyHEX'),
            addToPalette: document.getElementById('addToPalette'),
            clearPalette: document.getElementById('clearPalette'),
            colorPalette: document.getElementById('colorPalette'),
            toastContainer: document.getElementById('toastContainer')
        };

        this.init();
    }

    init() {
        this.bindEvents();
        this.renderGrid();
        this.updateUI();
        this.updateCurrentColor(0);
    }

    bindEvents() {
        // Navigation buttons
        this.elements.prevBtn.addEventListener('click', () => this.previousPage());
        this.elements.nextBtn.addEventListener('click', () => this.nextPage());
        this.elements.goBtn.addEventListener('click', () => this.goToPage());
        
        // Page input
        this.elements.pageInput.addEventListener('focus', () => {
            this.inputActive = true;
        });
        
        this.elements.pageInput.addEventListener('blur', () => {
            this.inputActive = false;
        });
        
        this.elements.pageInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/[^0-9]/g, '');
            if (e.target.value.length > 6) {
                e.target.value = e.target.value.slice(0, 6);
            }
        });
        
        this.elements.pageInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                this.goToPage();
            }
        });
        
        // Tool buttons
        this.elements.copyRGB.addEventListener('click', () => this.copyToClipboard(this.elements.currentRGB.textContent));
        this.elements.copyHEX.addEventListener('click', () => this.copyToClipboard(this.elements.currentHEX.textContent));
        this.elements.addToPalette.addEventListener('click', () => this.addCurrentToPalette());
        this.elements.clearPalette.addEventListener('click', () => this.clearPalette());
        
        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (this.inputActive) return;
            
            switch (e.key) {
                case 'ArrowLeft':
                    e.preventDefault();
                    this.previousPage();
                    break;
                case 'ArrowRight':
                    e.preventDefault();
                    this.nextPage();
                    break;
                case 'g':
                case 'G':
                    e.preventDefault();
                    this.elements.pageInput.focus();
                    break;
                case 'c':
                case 'C':
                    e.preventDefault();
                    this.copyToClipboard(this.elements.currentRGB.textContent);
                    break;
                case 'p':
                case 'P':
                    e.preventDefault();
                    this.addCurrentToPalette();
                    break;
            }
        });
    }

    toRGBText(idx) {
        const r = (idx >> 16) & 0xFF;
        const g = (idx >> 8) & 0xFF;
        const b = idx & 0xFF;
        return `rgb(${r}, ${g}, ${b})`;
    }

    toHEXText(idx) {
        const r = (idx >> 16) & 0xFF;
        const g = (idx >> 8) & 0xFF;
        const b = idx & 0xFF;
        return `#${r.toString(16).padStart(2, '0')}${g.toString(16).padStart(2, '0')}${b.toString(16).padStart(2, '0')}`.toUpperCase();
    }

    getPageStartIndex() {
        return (this.currentPage - 1) * this.COLORS_PER_PAGE;
    }

    renderGrid() {
        this.elements.colorGrid.innerHTML = '';
        const startIdx = this.getPageStartIndex();

        for (let i = 0; i < this.COLORS_PER_PAGE; i++) {
            const colorIdx = startIdx + i;
            if (colorIdx >= this.TOTAL_COLORS) break;

            const colorCell = document.createElement('div');
            colorCell.className = 'color-cell';
            
            const r = (colorIdx >> 16) & 0xFF;
            const g = (colorIdx >> 8) & 0xFF;
            const b = colorIdx & 0xFF;
            
            colorCell.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
            
            const colorInfo = document.createElement('div');
            colorInfo.className = 'color-info';
            colorInfo.textContent = this.toRGBText(colorIdx);
            
            colorCell.appendChild(colorInfo);
            
            colorCell.addEventListener('click', () => {
                this.updateCurrentColor(colorIdx);
                this.copyToClipboard(this.toRGBText(colorIdx));
            });

            colorCell.addEventListener('mouseenter', () => {
                this.updateCurrentColor(colorIdx);
            });

            this.elements.colorGrid.appendChild(colorCell);
        }
    }

    updateUI() {
        this.elements.pageInfo.textContent = `Page ${this.currentPage.toLocaleString()} of ${this.TOTAL_PAGES.toLocaleString()}`;
        this.elements.prevBtn.disabled = this.currentPage <= 1;
        this.elements.nextBtn.disabled = this.currentPage >= this.TOTAL_PAGES;
        
        if (!this.inputActive) {
            this.elements.pageInput.placeholder = `Page ${this.currentPage}`;
            this.elements.pageInput.value = '';
        }
    }

    updateCurrentColor(colorIdx) {
        this.currentColorIndex = colorIdx;
        
        const r = (colorIdx >> 16) & 0xFF;
        const g = (colorIdx >> 8) & 0xFF;
        const b = colorIdx & 0xFF;
        
        this.elements.currentColorPreview.style.backgroundColor = `rgb(${r}, ${g}, ${b})`;
        this.elements.currentRGB.textContent = this.toRGBText(colorIdx);
        this.elements.currentHEX.textContent = this.toHEXText(colorIdx);
        this.elements.currentIndex.textContent = colorIdx.toLocaleString();
    }

    previousPage() {
        if (this.currentPage > 1) {
            this.currentPage--;
            this.renderGrid();
            this.updateUI();
            this.updateCurrentColor(this.getPageStartIndex());
            this.showToast(`Page ${this.currentPage}`, 'success');
        }
    }

    nextPage() {
        if (this.currentPage < this.TOTAL_PAGES) {
            this.currentPage++;
            this.renderGrid();
            this.updateUI();
            this.updateCurrentColor(this.getPageStartIndex());
            this.showToast(`Page ${this.currentPage}`, 'success');
        }
    }

    goToPage() {
        const input = this.elements.pageInput.value.trim();
        if (input) {
            const pageNum = parseInt(input);
            if (pageNum >= 1 && pageNum <= this.TOTAL_PAGES) {
                this.currentPage = pageNum;
                this.renderGrid();
                this.updateUI();
                this.updateCurrentColor(this.getPageStartIndex());
                this.showToast(`Page ${this.currentPage}`, 'success');
                this.elements.pageInput.blur();
            } else {
                this.showToast(`Page out of range (1 - ${this.TOTAL_PAGES.toLocaleString()})`, 'error');
            }
        } else {
            this.showToast('Enter page number', 'error');
        }
    }

    async copyToClipboard(text) {
        try {
            await navigator.clipboard.writeText(text);
            this.showToast(`Copied: ${text}`, 'success');
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = text;
            document.body.appendChild(textArea);
            textArea.select();
            try {
                document.execCommand('copy');
                this.showToast(`Copied: ${text}`, 'success');
            } catch (fallbackErr) {
                this.showToast('Failed to copy to clipboard', 'error');
            }
            document.body.removeChild(textArea);
        }
    }

    addCurrentToPalette() {
        if (this.palette.length >= 12) {
            this.showToast('Palette is full (max 12 colors)', 'error');
            return;
        }
        
        if (this.palette.includes(this.currentColorIndex)) {
            this.showToast('Color already in palette', 'error');
            return;
        }
        
        this.palette.push(this.currentColorIndex);
        this.renderPalette();
        this.showToast('Color added to palette', 'success');
    }

    clearPalette() {
        this.palette = [];
        this.renderPalette();
        this.showToast('Palette cleared', 'success');
    }

    renderPalette() {
        this.elements.colorPalette.innerHTML = '';
        
        this.palette.forEach((colorIdx, index) => {
            const paletteColor = document.createElement('div');
            paletteColor.className = 'palette-color';
            paletteColor.style.backgroundColor = this.toRGBText(colorIdx);
            paletteColor.setAttribute('data-index', index + 1);
            
            paletteColor.addEventListener('click', () => {
                this.updateCurrentColor(colorIdx);
                this.showToast(`Selected palette color ${index + 1}`, 'success');
            });
            
            this.elements.colorPalette.appendChild(paletteColor);
        });
    }

    showToast(message, type = 'success') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-exclamation-circle';
        toast.innerHTML = `
            <i class="fas ${icon}"></i>
            <span>${message}</span>
        `;
        
        this.elements.toastContainer.appendChild(toast);
        
        setTimeout(() => {
            toast.style.animation = 'fadeOut 0.3s ease';
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.parentNode.removeChild(toast);
                }
            }, 300);
        }, 3000);
    }
}

// Initialize the app when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new RGBExplorer();
});