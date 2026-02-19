/**
 * SD-WAN Lecture Processing Pipeline - Frontend Application
 */

// API Base URL
const API_BASE = '';

// State
const state = {
    apiKeySaved: false,
    hasTranscript: false,
    currentOutputStep: 1,
    outputs: {
        1: null,
        2: null,
        3: null,
        4: null,
        5: null,
        6: null
    },
    stepStatus: {
        1: 'pending',
        2: 'pending',
        3: 'pending',
        4: 'pending',
        5: 'pending',
        6: 'pending'
    }
};

// ============================================
// Initialization
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
});

function initializeApp() {
    // Check initial status
    checkStatus();
    
    // Setup file upload
    setupFileUpload();
    
    // Setup output tabs
    setupOutputTabs();
    
    // Load saved API key from localStorage
    const savedKey = localStorage.getItem('openrouter_api_key');
    if (savedKey) {
        document.getElementById('apiKey').value = savedKey;
        saveApiKey(true);
    }
}

// ============================================
// API Key Management
// ============================================

function toggleApiKeyVisibility() {
    const input = document.getElementById('apiKey');
    const icon = document.getElementById('eyeIcon');
    
    if (input.type === 'password') {
        input.type = 'text';
        icon.innerHTML = `
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/>
            <line x1="1" y1="1" x2="23" y2="23"/>
        `;
    } else {
        input.type = 'password';
        icon.innerHTML = `
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
            <circle cx="12" cy="12" r="3"/>
        `;
    }
}

async function saveApiKey(silent = false) {
    const apiKey = document.getElementById('apiKey').value.trim();
    
    if (!apiKey) {
        if (!silent) showToast('Please enter an API key', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/key`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ apiKey })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.apiKeySaved = true;
            document.getElementById('apiKeyStatus').textContent = 'Saved';
            document.getElementById('apiKeyStatus').className = 'status-badge saved';
            
            // Save to localStorage
            localStorage.setItem('openrouter_api_key', apiKey);
            
            if (!silent) showToast('API key saved successfully', 'success');
        } else {
            throw new Error(data.error || 'Failed to save API key');
        }
    } catch (error) {
        state.apiKeySaved = false;
        document.getElementById('apiKeyStatus').textContent = 'Error';
        document.getElementById('apiKeyStatus').className = 'status-badge error';
        if (!silent) showToast(error.message, 'error');
    }
}

// ============================================
// Transcript Management
// ============================================

function switchTab(tab) {
    // Update tab buttons
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Update tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    
    if (tab === 'upload') {
        document.getElementById('uploadTab').classList.add('active');
    } else {
        document.getElementById('pasteTab').classList.add('active');
    }
}

function setupFileUpload() {
    const dropZone = document.getElementById('dropZone');
    const fileInput = document.getElementById('fileInput');
    
    // Drag and drop events
    dropZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        dropZone.classList.add('dragover');
    });
    
    dropZone.addEventListener('dragleave', () => {
        dropZone.classList.remove('dragover');
    });
    
    dropZone.addEventListener('drop', (e) => {
        e.preventDefault();
        dropZone.classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            handleFileUpload(files[0]);
        }
    });
    
    // File input change
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileUpload(e.target.files[0]);
        }
    });
}

async function handleFileUpload(file) {
    if (!file.name.endsWith('.txt') && !file.name.endsWith('.md')) {
        showTranscriptStatus('Please upload a .txt or .md file', 'error');
        return;
    }
    
    const formData = new FormData();
    formData.append('transcript', file);
    
    showLoading('Uploading transcript...');
    
    try {
        const response = await fetch(`${API_BASE}/api/transcript/upload`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.hasTranscript = true;
            showTranscriptStatus('Transcript uploaded successfully!', 'success');
            resetPipelineUI();
        } else {
            throw new Error(data.error || 'Failed to upload transcript');
        }
    } catch (error) {
        showTranscriptStatus(error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function submitTranscriptText() {
    const text = document.getElementById('transcriptText').value.trim();
    
    if (!text) {
        showTranscriptStatus('Please enter transcript text', 'error');
        return;
    }
    
    showLoading('Saving transcript...');
    
    try {
        const response = await fetch(`${API_BASE}/api/transcript/text`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ transcript: text })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.hasTranscript = true;
            showTranscriptStatus('Transcript saved successfully!', 'success');
            resetPipelineUI();
        } else {
            throw new Error(data.error || 'Failed to save transcript');
        }
    } catch (error) {
        showTranscriptStatus(error.message, 'error');
    } finally {
        hideLoading();
    }
}

function showTranscriptStatus(message, type) {
    const status = document.getElementById('transcriptStatus');
    status.textContent = message;
    status.className = `transcript-status ${type}`;
}

// ============================================
// Pipeline Control
// ============================================

async function checkStatus() {
    try {
        const response = await fetch(`${API_BASE}/api/status`);
        const data = await response.json();
        
        state.apiKeySaved = data.hasApiKey;
        state.hasTranscript = data.hasTranscript;
        
        // Update step statuses
        for (let i = 1; i <= 6; i++) {
            const stepKey = `step${i}`;
            if (data.steps[stepKey]) {
                state.stepStatus[i] = data.steps[stepKey].status;
                updateAgentUI(i, data.steps[stepKey].status);
            }
        }
        
        updatePipelineControls();
    } catch (error) {
        console.error('Failed to check status:', error);
    }
}

async function runAgent(step) {
    if (!state.apiKeySaved) {
        showToast('Please save your API key first', 'warning');
        return;
    }
    
    if (!state.hasTranscript) {
        showToast('Please upload a transcript first', 'warning');
        return;
    }
    
    showLoading(`Running Step ${step}...`);
    updateAgentUI(step, 'running');
    
    try {
        const response = await fetch(`${API_BASE}/api/run/${step}`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.stepStatus[step] = 'complete';
            state.outputs[step] = data.output;
            updateAgentUI(step, 'complete');
            updatePipelineControls();
            showToast(`Step ${step} completed successfully!`, 'success');
        } else {
            throw new Error(data.error || `Step ${step} failed`);
        }
    } catch (error) {
        state.stepStatus[step] = 'error';
        updateAgentUI(step, 'error');
        showToast(error.message, 'error');
    } finally {
        hideLoading();
    }
}

async function runSequential() {
    if (!state.apiKeySaved) {
        showToast('Please save your API key first', 'warning');
        return;
    }
    
    if (!state.hasTranscript) {
        showToast('Please upload a transcript first', 'warning');
        return;
    }
    
    showLoading('Running sequential phase (Steps 1-2)...');
    
    try {
        const response = await fetch(`${API_BASE}/api/run-sequential`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            state.stepStatus[1] = 'complete';
            state.stepStatus[2] = 'complete';
            updateAgentUI(1, 'complete');
            updateAgentUI(2, 'complete');
            updatePipelineControls();
            showToast('Sequential phase completed!', 'success');
        } else {
            throw new Error(data.error || 'Sequential phase failed');
        }
    } catch (error) {
        showToast(error.message, 'error');
        checkStatus(); // Refresh status
    } finally {
        hideLoading();
    }
}

async function runParallel() {
    if (state.stepStatus[2] !== 'complete') {
        showToast('Please complete Step 2 first', 'warning');
        return;
    }
    
    showLoading('Running parallel phase (Steps 3-6)...');
    
    // Mark all as running
    [3, 4, 5, 6].forEach(step => updateAgentUI(step, 'running'));
    
    try {
        const response = await fetch(`${API_BASE}/api/run-parallel`, {
            method: 'POST'
        });
        
        const data = await response.json();
        
        if (response.ok) {
            // Update based on results
            data.results.forEach(result => {
                if (result.success) {
                    state.stepStatus[result.step] = 'complete';
                    updateAgentUI(result.step, 'complete');
                } else {
                    state.stepStatus[result.step] = 'error';
                    updateAgentUI(result.step, 'error');
                }
            });
            showToast('Parallel phase completed!', 'success');
        } else {
            throw new Error(data.error || 'Parallel phase failed');
        }
    } catch (error) {
        showToast(error.message, 'error');
        checkStatus(); // Refresh status
    } finally {
        hideLoading();
    }
}

async function resetPipeline() {
    try {
        const response = await fetch(`${API_BASE}/api/reset`, {
            method: 'POST'
        });
        
        if (response.ok) {
            resetPipelineUI();
            showToast('Pipeline reset successfully', 'success');
        }
    } catch (error) {
        showToast('Failed to reset pipeline', 'error');
    }
}

function resetPipelineUI() {
    for (let i = 1; i <= 6; i++) {
        state.stepStatus[i] = 'pending';
        state.outputs[i] = null;
        updateAgentUI(i, 'pending');
    }
    updatePipelineControls();
}

// ============================================
// UI Updates
// ============================================

function updateAgentUI(step, status) {
    const card = document.getElementById(`agent${step}Card`);
    const statusEl = document.getElementById(`agent${step}Status`);
    const runBtn = document.getElementById(`runBtn${step}`);
    const viewBtn = document.getElementById(`viewBtn${step}`);
    
    // Update card class
    card.className = 'agent-card';
    if (status === 'running') card.classList.add('running');
    if (status === 'complete') card.classList.add('complete');
    if (status === 'error') card.classList.add('error');
    
    // Update status display
    const statusDot = statusEl.querySelector('.status-dot');
    const statusText = statusEl.querySelector('.status-text');
    
    statusDot.className = `status-dot ${status}`;
    
    const statusMessages = {
        pending: step === 1 ? 'Ready to run' : `Waiting for Step ${step - 1}`,
        running: 'Processing...',
        complete: 'Completed',
        error: 'Error occurred'
    };
    
    statusText.textContent = statusMessages[status] || status;
    
    // Update buttons
    runBtn.disabled = status === 'running';
    viewBtn.disabled = status !== 'complete';
    
    // Special handling for dependencies
    if (step === 2 && state.stepStatus[1] !== 'complete') {
        runBtn.disabled = true;
    }
    if (step >= 3 && state.stepStatus[2] !== 'complete') {
        runBtn.disabled = true;
    }
}

function updatePipelineControls() {
    const sequentialBtn = document.getElementById('sequentialBtn');
    const parallelBtn = document.getElementById('parallelBtn');
    
    // Sequential button
    sequentialBtn.disabled = !state.apiKeySaved || !state.hasTranscript;
    
    // Parallel button
    parallelBtn.disabled = state.stepStatus[2] !== 'complete';
}

// ============================================
// Output Viewer
// ============================================

function setupOutputTabs() {
    const tabs = document.querySelectorAll('.output-tab');
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Update active tab
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            // Load output
            const step = parseInt(tab.dataset.step);
            loadOutput(step);
        });
    });
}

async function viewOutput(step) {
    state.currentOutputStep = step;
    
    // Show output section
    const outputSection = document.getElementById('outputSection');
    outputSection.classList.add('visible');
    
    // Update tabs
    const tabs = document.querySelectorAll('.output-tab');
    tabs.forEach(t => t.classList.remove('active'));
    tabs[step - 1].classList.add('active');
    
    // Load output
    await loadOutput(step);
    
    // Scroll to output
    outputSection.scrollIntoView({ behavior: 'smooth' });
}

async function loadOutput(step) {
    const contentEl = document.getElementById('outputContent');
    contentEl.textContent = 'Loading...';
    
    try {
        const response = await fetch(`${API_BASE}/api/output/${step}`);
        const data = await response.json();
        
        if (response.ok) {
            state.outputs[step] = data.output;
            
            // Check if HTML content for Step 3
            if (step === 3 && data.output.includes('<main')) {
                renderHTMLPreview(data.output);
            } else {
                contentEl.textContent = data.output;
            }
        } else {
            contentEl.textContent = 'Output not available';
        }
    } catch (error) {
        contentEl.textContent = 'Failed to load output';
    }
}

function renderHTMLPreview(html) {
    const outputContent = document.querySelector('.output-content');
    outputContent.classList.add('html-preview');
    outputContent.innerHTML = `<iframe id="htmlPreview"></iframe>`;
    
    const iframe = document.getElementById('htmlPreview');
    iframe.contentDocument.open();
    iframe.contentDocument.write(html);
    iframe.contentDocument.close();
}

function copyOutput() {
    const output = state.outputs[state.currentOutputStep];
    
    if (!output) {
        showToast('No output to copy', 'warning');
        return;
    }
    
    navigator.clipboard.writeText(output)
        .then(() => showToast('Copied to clipboard!', 'success'))
        .catch(() => showToast('Failed to copy', 'error'));
}

function downloadOutput() {
    const output = state.outputs[state.currentOutputStep];
    
    if (!output) {
        showToast('No output to download', 'warning');
        return;
    }
    
    const extensions = {
        1: 'md',
        2: 'md',
        3: 'html',
        4: 'md',
        5: 'md',
        6: 'md'
    };
    
    const names = {
        1: 'beat-sheet',
        2: 'study-guide',
        3: 'content',
        4: 'slide-outline',
        5: 'lab-exercises',
        6: 'quiz'
    };
    
    const ext = extensions[state.currentOutputStep];
    const name = names[state.currentOutputStep];
    
    const blob = new Blob([output], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `${name}.${ext}`;
    a.click();
    
    URL.revokeObjectURL(url);
    showToast('Download started!', 'success');
}

function closeOutput() {
    const outputContent = document.querySelector('.output-content');
    outputContent.classList.remove('html-preview');
    
    document.getElementById('outputSection').classList.remove('visible');
}

// ============================================
// Utilities
// ============================================

function showLoading(text = 'Processing...') {
    document.getElementById('loadingText').textContent = text;
    document.getElementById('loadingOverlay').classList.add('show');
}

function hideLoading() {
    document.getElementById('loadingOverlay').classList.remove('show');
}

function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    toast.textContent = message;
    toast.className = `toast ${type} show`;
    
    setTimeout(() => {
        toast.classList.remove('show');
    }, 3000);
}
