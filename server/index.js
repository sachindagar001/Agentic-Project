/**
 * SD-WAN Lecture Processing Pipeline - Main Server
 * Express server that orchestrates the 6-step agent pipeline
 */

const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');

// Services
const { validateApiKey } = require('./services/openrouter');
const fileHandler = require('./services/fileHandler');

// Agents
const { runAgent1 } = require('./agents/agent1-beats');
const { runAgent2 } = require('./agents/agent2-notes');
const { runAgent3 } = require('./agents/agent3-html');
const { runAgent4 } = require('./agents/agent4-slides');
const { runAgent5 } = require('./agents/agent5-labs');
const { runAgent6 } = require('./agents/agent6-quiz');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Static files
app.use(express.static(path.join(__dirname, '../public')));

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB limit
});

// In-memory storage for API key and pipeline state
let currentApiKey = null;
const pipelineState = {
    transcript: null,
    step1: { status: 'pending', output: null, error: null, timestamp: null },
    step2: { status: 'pending', output: null, error: null, timestamp: null },
    step3: { status: 'pending', output: null, error: null, timestamp: null },
    step4: { status: 'pending', output: null, error: null, timestamp: null },
    step5: { status: 'pending', output: null, error: null, timestamp: null },
    step6: { status: 'pending', output: null, error: null, timestamp: null }
};

// ============== API Routes ==============

/**
 * Save API key
 */
app.post('/api/key', (req, res) => {
    const { apiKey } = req.body;
    
    if (!apiKey || typeof apiKey !== 'string') {
        return res.status(400).json({ error: 'API key is required' });
    }
    
    currentApiKey = apiKey.trim();
    res.json({ success: true, message: 'API key saved' });
});

/**
 * Validate API key
 */
app.post('/api/validate-key', async (req, res) => {
    const { apiKey } = req.body;
    const keyToValidate = apiKey || currentApiKey;
    
    if (!keyToValidate) {
        return res.status(400).json({ valid: false, error: 'No API key provided' });
    }
    
    try {
        const isValid = await validateApiKey(keyToValidate);
        res.json({ valid: isValid });
    } catch (error) {
        res.status(500).json({ valid: false, error: error.message });
    }
});

/**
 * Upload transcript file
 */
app.post('/api/transcript/upload', upload.single('transcript'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'No file uploaded' });
    }
    
    const content = req.file.buffer.toString('utf-8');
    fileHandler.saveTranscript(content);
    pipelineState.transcript = content;
    
    // Reset pipeline state when new transcript is uploaded
    resetPipelineState();
    
    res.json({ success: true, message: 'Transcript uploaded successfully' });
});

/**
 * Submit transcript as text
 */
app.post('/api/transcript/text', (req, res) => {
    const { transcript } = req.body;
    
    if (!transcript || typeof transcript !== 'string') {
        return res.status(400).json({ error: 'Transcript text is required' });
    }
    
    fileHandler.saveTranscript(transcript);
    pipelineState.transcript = transcript;
    
    // Reset pipeline state when new transcript is submitted
    resetPipelineState();
    
    res.json({ success: true, message: 'Transcript saved successfully' });
});

/**
 * Get curriculum
 */
app.get('/api/curriculum', (req, res) => {
    try {
        const curriculum = fileHandler.readCurriculum();
        res.json({ curriculum });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get pipeline status
 */
app.get('/api/status', (req, res) => {
    res.json({
        hasApiKey: !!currentApiKey,
        hasTranscript: !!(pipelineState.transcript || fileHandler.readCurrentTranscript()),
        steps: {
            step1: { status: pipelineState.step1.status, timestamp: pipelineState.step1.timestamp },
            step2: { status: pipelineState.step2.status, timestamp: pipelineState.step2.timestamp },
            step3: { status: pipelineState.step3.status, timestamp: pipelineState.step3.timestamp },
            step4: { status: pipelineState.step4.status, timestamp: pipelineState.step4.timestamp },
            step5: { status: pipelineState.step5.status, timestamp: pipelineState.step5.timestamp },
            step6: { status: pipelineState.step6.status, timestamp: pipelineState.step6.timestamp }
        }
    });
});

/**
 * Run a specific agent step
 */
app.post('/api/run/:step', async (req, res) => {
    const step = parseInt(req.params.step);
    
    if (!currentApiKey) {
        return res.status(400).json({ error: 'API key not set. Please set your API key first.' });
    }
    
    if (step < 1 || step > 6) {
        return res.status(400).json({ error: 'Invalid step number. Must be 1-6.' });
    }
    
    // Check dependencies
    if (step >= 2 && pipelineState.step1.status !== 'complete') {
        return res.status(400).json({ error: 'Step 1 must be completed first.' });
    }
    
    if (step >= 3 && pipelineState.step2.status !== 'complete') {
        return res.status(400).json({ error: 'Step 2 must be completed first.' });
    }
    
    try {
        const result = await runStep(step);
        res.json({ success: true, output: result });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Get output for a specific step
 */
app.get('/api/output/:step', (req, res) => {
    const step = parseInt(req.params.step);
    
    if (step < 1 || step > 6) {
        return res.status(400).json({ error: 'Invalid step number. Must be 1-6.' });
    }
    
    const stepKey = `step${step}`;
    const output = pipelineState[stepKey].output || fileHandler.readOutput(step);
    
    if (!output) {
        return res.status(404).json({ error: 'Output not found for this step' });
    }
    
    res.json({ output });
});

/**
 * Run sequential phase (Steps 1 and 2)
 */
app.post('/api/run-sequential', async (req, res) => {
    if (!currentApiKey) {
        return res.status(400).json({ error: 'API key not set. Please set your API key first.' });
    }
    
    try {
        // Run Step 1
        pipelineState.step1.status = 'running';
        const step1Result = await runStep(1);
        pipelineState.step1 = {
            status: 'complete',
            output: step1Result,
            error: null,
            timestamp: new Date().toISOString()
        };
        
        // Run Step 2
        pipelineState.step2.status = 'running';
        const step2Result = await runStep(2);
        pipelineState.step2 = {
            status: 'complete',
            output: step2Result,
            error: null,
            timestamp: new Date().toISOString()
        };
        
        res.json({ 
            success: true, 
            message: 'Sequential phase completed',
            step1: { status: 'complete', timestamp: pipelineState.step1.timestamp },
            step2: { status: 'complete', timestamp: pipelineState.step2.timestamp }
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Run parallel phase (Steps 3, 4, 5, 6)
 */
app.post('/api/run-parallel', async (req, res) => {
    if (!currentApiKey) {
        return res.status(400).json({ error: 'API key not set. Please set your API key first.' });
    }
    
    if (pipelineState.step2.status !== 'complete') {
        return res.status(400).json({ error: 'Step 2 must be completed first.' });
    }
    
    // Set all to running
    [3, 4, 5, 6].forEach(step => {
        pipelineState[`step${step}`].status = 'running';
    });
    
    try {
        // Run all parallel steps
        const results = await Promise.all([
            runStep(3).then(result => {
                pipelineState.step3 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
                return { step: 3, success: true };
            }).catch(error => {
                pipelineState.step3 = { status: 'error', output: null, error: error.message, timestamp: new Date().toISOString() };
                return { step: 3, success: false, error: error.message };
            }),
            
            runStep(4).then(result => {
                pipelineState.step4 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
                return { step: 4, success: true };
            }).catch(error => {
                pipelineState.step4 = { status: 'error', output: null, error: error.message, timestamp: new Date().toISOString() };
                return { step: 4, success: false, error: error.message };
            }),
            
            runStep(5).then(result => {
                pipelineState.step5 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
                return { step: 5, success: true };
            }).catch(error => {
                pipelineState.step5 = { status: 'error', output: null, error: error.message, timestamp: new Date().toISOString() };
                return { step: 5, success: false, error: error.message };
            }),
            
            runStep(6).then(result => {
                pipelineState.step6 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
                return { step: 6, success: true };
            }).catch(error => {
                pipelineState.step6 = { status: 'error', output: null, error: error.message, timestamp: new Date().toISOString() };
                return { step: 6, success: false, error: error.message };
            })
        ]);
        
        res.json({ 
            success: true, 
            message: 'Parallel phase completed',
            results
        });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

/**
 * Reset pipeline state
 */
app.post('/api/reset', (req, res) => {
    resetPipelineState();
    res.json({ success: true, message: 'Pipeline reset' });
});

// ============== Helper Functions ==============

function resetPipelineState() {
    pipelineState.step1 = { status: 'pending', output: null, error: null, timestamp: null };
    pipelineState.step2 = { status: 'pending', output: null, error: null, timestamp: null };
    pipelineState.step3 = { status: 'pending', output: null, error: null, timestamp: null };
    pipelineState.step4 = { status: 'pending', output: null, error: null, timestamp: null };
    pipelineState.step5 = { status: 'pending', output: null, error: null, timestamp: null };
    pipelineState.step6 = { status: 'pending', output: null, error: null, timestamp: null };
}

async function runStep(step) {
    const transcript = pipelineState.transcript || fileHandler.readCurrentTranscript();
    const curriculum = fileHandler.readCurriculum();
    
    let result;
    
    switch (step) {
        case 1:
            pipelineState.step1.status = 'running';
            result = await runAgent1(currentApiKey, transcript, curriculum);
            pipelineState.step1 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(1, result);
            break;
            
        case 2:
            pipelineState.step2.status = 'running';
            result = await runAgent2(currentApiKey, transcript, pipelineState.step1.output, curriculum);
            pipelineState.step2 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(2, result);
            break;
            
        case 3:
            pipelineState.step3.status = 'running';
            result = await runAgent3(currentApiKey, pipelineState.step2.output);
            pipelineState.step3 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(3, result);
            break;
            
        case 4:
            pipelineState.step4.status = 'running';
            result = await runAgent4(currentApiKey, transcript, pipelineState.step2.output, pipelineState.step1.output);
            pipelineState.step4 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(4, result);
            break;
            
        case 5:
            pipelineState.step5.status = 'running';
            result = await runAgent5(currentApiKey, transcript, pipelineState.step1.output, pipelineState.step2.output);
            pipelineState.step5 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(5, result);
            break;
            
        case 6:
            pipelineState.step6.status = 'running';
            result = await runAgent6(currentApiKey, pipelineState.step1.output, pipelineState.step2.output, transcript);
            pipelineState.step6 = { status: 'complete', output: result, error: null, timestamp: new Date().toISOString() };
            fileHandler.saveOutput(6, result);
            break;
            
        default:
            throw new Error(`Unknown step: ${step}`);
    }
    
    return result;
}

// ============== Start Server ==============

app.listen(PORT, () => {
    console.log(`
╔══════════════════════════════════════════════════════════════╗
║     SD-WAN Lecture Processing Pipeline                       ║
║     Server running at http://localhost:${PORT}                  ║
╚══════════════════════════════════════════════════════════════╝
    `);
});
