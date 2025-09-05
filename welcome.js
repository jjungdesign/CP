class ImportModal {
    constructor() {
        this.uploadArea = document.getElementById('upload-area');
        this.fileInput = document.getElementById('file-input');
        this.uploadContainer = document.getElementById('upload-container');
        this.loadingContainer = document.getElementById('loading-container');
        
        this.init();
    }

    init() {
        this.setupDragAndDrop();
        this.setupFileInput();
    }

    setupDragAndDrop() {
        if (!this.uploadArea) {
            console.error('Upload area not found');
            return;
        }

        // Prevent default drag behaviors on the entire document
        document.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        document.addEventListener('drop', (e) => {
            e.preventDefault();
        });

        // Upload area specific events
        this.uploadArea.addEventListener('dragenter', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Drag enter');
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Drag over');
            this.uploadArea.classList.add('dragover');
        });

        this.uploadArea.addEventListener('dragleave', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Drag leave');
            this.uploadArea.classList.remove('dragover');
        });

        this.uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            e.stopPropagation();
            console.log('Drop event triggered');
            this.uploadArea.classList.remove('dragover');
            
            const files = e.dataTransfer.files;
            console.log('Files dropped:', files.length);
            
            if (files.length > 0) {
                const file = files[0];
                console.log('Processing file:', file.name, file.type);
                this.processFile(file);
            }
        });

        // Click to browse
        this.uploadArea.addEventListener('click', () => {
            console.log('Upload area clicked');
            this.fileInput.click();
        });

        console.log('Drag and drop setup complete');
    }

    setupFileInput() {
        if (!this.fileInput) {
            console.error('File input not found');
            return;
        }

        this.fileInput.addEventListener('change', (e) => {
            const files = e.target.files;
            console.log('File input change detected:', files.length);
            if (files.length > 0) {
                console.log('Processing file from input:', files[0].name);
                this.processFile(files[0]);
            }
        });
    }

    processFile(file) {
        console.log('🚀 Processing file:', file.name, file.type, file.size);
        console.log('📁 File details:', {
            name: file.name,
            type: file.type,
            size: file.size,
            lastModified: new Date(file.lastModified)
        });
        
        // Validate file type
        const validTypes = [
            'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', // .xlsx
            'application/vnd.ms-excel', // .xls
            'text/csv', // .csv
            'application/csv' // .csv alternative
        ];
        
        const validExtensions = ['.xlsx', '.xls', '.csv'];
        const fileName = file.name.toLowerCase();
        const hasValidExtension = validExtensions.some(ext => fileName.endsWith(ext));
        
        console.log('File validation:', {
            type: file.type,
            hasValidExtension,
            validTypes: validTypes.includes(file.type)
        });
        
        if (!validTypes.includes(file.type) && !hasValidExtension) {
            this.showError('Please upload a valid Excel or CSV file.');
            return;
        }

        // Show loading state
        this.showLoading();

        // Parse the actual Excel file
        const reader = new FileReader();
        
        reader.onload = (e) => {
            try {
                console.log('File read successfully, parsing...');
                const data = new Uint8Array(e.target.result);
                const workbook = XLSX.read(data, { type: 'array' });
                
                // Get the first sheet
                const firstSheetName = workbook.SheetNames[0];
                const worksheet = workbook.Sheets[firstSheetName];
                
                console.log('Sheet names:', workbook.SheetNames);
                console.log('First sheet:', firstSheetName);
                
                // Convert to JSON (first 10 rows only)
                const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
                
                console.log('Total rows in file:', jsonData.length);
                
                // Take only first 10 rows
                const first10Rows = jsonData.slice(0, 10);
                
                console.log('First 10 rows:', first10Rows);
                
                // Store the parsed data
                const fileInfo = {
                    name: file.name,
                    size: file.size,
                    type: file.type,
                    lastModified: file.lastModified,
                    uploadedAt: new Date().toISOString(),
                    data: first10Rows,
                    totalRows: jsonData.length,
                    previewMode: true
                };
                
                localStorage.setItem('uploadedFile', JSON.stringify(fileInfo));
                
                console.log('File processed successfully, showing loading for 2.5 seconds...');
                
                // Update loading text after 1.5 seconds
                setTimeout(() => {
                    const loadingText = document.querySelector('.upload-loading-state .loading-text p');
                    if (loadingText) {
                        loadingText.textContent = 'Processing complete...';
                    }
                }, 1500);
                
                // Add delay to show loading state for 2.5 seconds total
                setTimeout(() => {
                    console.log('Loading complete, navigating to spreadsheet...');
                    // Navigate to main spreadsheet interface
                    this.navigateToSpreadsheet();
                }, 2500);
                
            } catch (error) {
                console.error('Error parsing file:', error);
                this.showError('Error reading file. Please make sure it\'s a valid Excel file.');
                this.hideLoading();
            }
        };
        
        reader.onerror = (error) => {
            console.error('FileReader error:', error);
            this.showError('Error reading file.');
            this.hideLoading();
        };
        
        console.log('Starting file read...');
        reader.readAsArrayBuffer(file);
    }

    showLoading() {
        console.log('🔄 Showing loading state in drop box');
        console.log('Upload area element:', this.uploadArea);
        
        // Show loading state inside the upload area
        this.uploadArea.innerHTML = `
            <div class="upload-loading-state">
                <div class="loading-text">
                    <p>Importing first 10 rows...</p>
                </div>
                <div class="progress-bar-container">
                    <div class="progress-bar">
                        <div class="progress-bar-fill"></div>
                    </div>
                </div>
            </div>
        `;
        
        // Add loading class for styling
        this.uploadArea.classList.add('loading');
        console.log('✅ Loading state applied to upload area');
    }

    hideLoading() {
        console.log('Hiding loading state');
        this.loadingContainer.style.display = 'none';
        this.uploadContainer.style.display = 'block';
    }

    navigateToSpreadsheet() {
        console.log('Navigating to spreadsheet');
        window.location.href = 'spreadsheet.html';
    }

    showError(message) {
        console.error('Error:', message);
        alert(message);
    }
}

// Test function
function testFileInput() {
    console.log('Test button clicked');
    document.getElementById('file-input').click();
}

// Initialize the import modal when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing ImportModal');
    new ImportModal();
}); 