// Quantum Password Generator - Enhanced Version
class QuantumPasswordGenerator {
    constructor() {
        this.symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?~';
        this.similarChars = 'il1Lo0O';
        this.history = [];
        this.config = {};
        
        this.init();
    }

    init() {
        this.loadConfig();
        this.loadHistory();
        this.setupEventListeners();
        this.initParticles();
        this.updateStrengthIndicator();
        console.log('🔐 Quantum Password Generator initialized');
    }

    // Element References
    getElements() {
        return {
            result: document.getElementById('result'),
            length: document.getElementById('length'),
            lengthValue: document.getElementById('length-value'),
            uppercase: document.getElementById('uppercase'),
            lowercase: document.getElementById('lowercase'),
            numbers: document.getElementById('numbers'),
            symbols: document.getElementById('symbols'),
            excludeSimilar: document.getElementById('exclude-similar'),
            allowRepeat: document.getElementById('allow-repeat'),
            generate: document.getElementById('generate'),
            clipboard: document.getElementById('clipboard'),
            refresh: document.getElementById('refresh'),
            saveConfig: document.getElementById('save-config'),
            strengthText: document.getElementById('strength-text'),
            strengthProgress: document.getElementById('strength-progress'),
            advancedToggle: document.getElementById('advanced-toggle'),
            advancedContent: document.getElementById('advanced-content'),
            clearHistory: document.getElementById('clear-history'),
            historyList: document.getElementById('history-list'),
            notification: document.getElementById('notification')
        };
    }

    // Event Listeners Setup
    setupEventListeners() {
        const el = this.getElements();

        // Generate password
        el.generate.addEventListener('click', () => this.generatePassword());
        el.refresh.addEventListener('click', () => this.generatePassword());

        // Copy to clipboard
        el.clipboard.addEventListener('click', () => this.copyToClipboard());

        // Save configuration
        el.saveConfig.addEventListener('click', () => this.saveConfiguration());

        // Real-time updates
        el.length.addEventListener('input', (e) => {
            el.lengthValue.textContent = e.target.value;
            this.updateStrengthIndicator();
        });

        // Checkbox changes
        [el.uppercase, el.lowercase, el.numbers, el.symbols, el.excludeSimilar, el.allowRepeat].forEach(checkbox => {
            checkbox.addEventListener('change', () => this.updateStrengthIndicator());
        });

        // Advanced options toggle
        el.advancedToggle.addEventListener('click', () => this.toggleAdvancedOptions());

        // Clear history
        el.clearHistory.addEventListener('click', () => this.clearHistory());

        // Keyboard shortcuts
        document.addEventListener('keydown', (e) => {
            if (e.ctrlKey && e.key === 'Enter') {
                this.generatePassword();
            }
            if (e.ctrlKey && e.key === 'c' && el.result.textContent !== 'Your password will appear here') {
                this.copyToClipboard();
            }
        });

        // Initialize with a password
        this.generatePassword();
    }

    // Password Generation Core
    generatePassword() {
        const el = this.getElements();
        
        const config = {
            length: parseInt(el.length.value),
            uppercase: el.uppercase.checked,
            lowercase: el.lowercase.checked,
            numbers: el.numbers.checked,
            symbols: el.symbols.checked,
            excludeSimilar: el.excludeSimilar.checked,
            allowRepeat: el.allowRepeat.checked
        };

        // Validation
        if (!this.validateConfig(config)) {
            this.showNotification('Please select at least one character type', 'error');
            return;
        }

        const password = this.createPassword(config);
        el.result.textContent = password;
        el.result.classList.remove('empty');

        this.addToHistory(password);
        this.updateStrengthIndicator(password);
        this.showNotification('New password generated!', 'success');
    }

    // Advanced Password Creation Algorithm
    createPassword(config) {
        let password = '';
        const characterPool = this.getCharacterPool(config);
        
        if (characterPool.length === 0) return '';

        // Ensure at least one character from each selected type
        password += this.getRequiredCharacters(config);

        // Fill the rest of the password
        while (password.length < config.length) {
            const randomChar = this.getRandomChar(characterPool, config.excludeSimilar ? this.similarChars : '');
            
            if (config.allowRepeat || !password.includes(randomChar)) {
                password += randomChar;
            }
        }

        // Shuffle the password for better randomness
        password = this.shuffleString(password.slice(0, config.length));

        return password;
    }

    getCharacterPool(config) {
        let pool = '';
        
        if (config.lowercase) pool += this.getLowercaseChars(config.excludeSimilar);
        if (config.uppercase) pool += this.getUppercaseChars(config.excludeSimilar);
        if (config.numbers) pool += this.getNumberChars(config.excludeSimilar);
        if (config.symbols) pool += this.symbols;

        return pool;
    }

    getRequiredCharacters(config) {
        let required = '';
        
        if (config.lowercase) required += this.getRandomLower(config.excludeSimilar);
        if (config.uppercase) required += this.getRandomUpper(config.excludeSimilar);
        if (config.numbers) required += this.getRandomNumber(config.excludeSimilar);
        if (config.symbols) required += this.getRandomSymbol();

        return required;
    }

    // Character Generation Functions
    getRandomChar(pool, excludeChars = '') {
        let char;
        do {
            char = pool[Math.floor(Math.random() * pool.length)];
        } while (excludeChars && excludeChars.includes(char));
        return char;
    }

    getRandomLower(excludeSimilar = false) {
        const chars = this.getLowercaseChars(excludeSimilar);
        return chars[Math.floor(Math.random() * chars.length)];
    }

    getRandomUpper(excludeSimilar = false) {
        const chars = this.getUppercaseChars(excludeSimilar);
        return chars[Math.floor(Math.random() * chars.length)];
    }

    getRandomNumber(excludeSimilar = false) {
        const chars = this.getNumberChars(excludeSimilar);
        return chars[Math.floor(Math.random() * chars.length)];
    }

    getRandomSymbol() {
        return this.symbols[Math.floor(Math.random() * this.symbols.length)];
    }

    getLowercaseChars(excludeSimilar = false) {
        const all = 'abcdefghijklmnopqrstuvwxyz';
        return excludeSimilar ? all.split('').filter(c => !this.similarChars.includes(c)).join('') : all;
    }

    getUppercaseChars(excludeSimilar = false) {
        const all = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        return excludeSimilar ? all.split('').filter(c => !this.similarChars.includes(c)).join('') : all;
    }

    getNumberChars(excludeSimilar = false) {
        const all = '0123456789';
        return excludeSimilar ? all.split('').filter(c => !this.similarChars.includes(c)).join('') : all;
    }

    // Password Strength Analysis
    calculatePasswordStrength(password) {
        if (!password) return { strength: 0, text: 'None' };

        let score = 0;
        const length = password.length;

        // Length score
        if (length >= 8) score += 1;
        if (length >= 12) score += 1;
        if (length >= 16) score += 1;
        if (length >= 20) score += 1;

        // Character variety score
        const hasLower = /[a-z]/.test(password);
        const hasUpper = /[A-Z]/.test(password);
        const hasNumbers = /[0-9]/.test(password);
        const hasSymbols = /[^a-zA-Z0-9]/.test(password);

        if (hasLower) score += 1;
        if (hasUpper) score += 1;
        if (hasNumbers) score += 1;
        if (hasSymbols) score += 1;

        // Bonus for multiple character types
        const typeCount = [hasLower, hasUpper, hasNumbers, hasSymbols].filter(Boolean).length;
        if (typeCount >= 3) score += 1;
        if (typeCount >= 4) score += 1;

        // Penalty for common patterns
        if (/(.)\1{2,}/.test(password)) score -= 1; // Repeated characters
        if (/123|abc|password|qwerty/i.test(password)) score -= 2; // Common patterns

        // Normalize score
        score = Math.max(0, Math.min(score, 8));

        // Convert to strength levels
        const levels = [
            { strength: 0, text: 'Very Weak', class: 'strength-weak' },
            { strength: 2, text: 'Weak', class: 'strength-weak' },
            { strength: 4, text: 'Fair', class: 'strength-fair' },
            { strength: 6, text: 'Good', class: 'strength-good' },
            { strength: 7, text: 'Strong', class: 'strength-strong' }
        ];

        const level = levels.reduce((prev, curr) => 
            score >= curr.strength ? curr : prev
        );

        return {
            strength: score,
            text: level.text,
            class: level.class,
            percentage: (score / 8) * 100
        };
    }

    updateStrengthIndicator(password = null) {
        const el = this.getElements();
        
        if (!password) {
            // Calculate potential strength based on configuration
            const config = {
                length: parseInt(el.length.value),
                uppercase: el.uppercase.checked,
                lowercase: el.lowercase.checked,
                numbers: el.numbers.checked,
                symbols: el.symbols.checked
            };
            
            password = this.estimateStrengthFromConfig(config);
        }

        const strength = this.calculatePasswordStrength(password);
        
        el.strengthText.textContent = strength.text;
        el.strengthProgress.className = 'strength-progress';
        el.strengthProgress.classList.add(strength.class);
    }

    estimateStrengthFromConfig(config) {
        let estimated = '';
        if (config.lowercase) estimated += 'a';
        if (config.uppercase) estimated += 'A';
        if (config.numbers) estimated += '1';
        if (config.symbols) estimated += '!';
        
        // Add characters to reach the configured length
        while (estimated.length < config.length) {
            estimated += 'x';
        }
        
        return estimated;
    }

    // Utility Functions
    shuffleString(str) {
        const array = str.split('');
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
        return array.join('');
    }

    validateConfig(config) {
        return config.uppercase || config.lowercase || config.numbers || config.symbols;
    }

    // Clipboard Functionality
    async copyToClipboard() {
        const el = this.getElements();
        const password = el.result.textContent;

        if (!password || password === 'Your password will appear here') {
            this.showNotification('No password to copy', 'error');
            return;
        }

        try {
            await navigator.clipboard.writeText(password);
            this.showNotification('Password copied to clipboard!', 'success');
            
            // Visual feedback
            el.clipboard.innerHTML = '<i class="fas fa-check"></i>';
            setTimeout(() => {
                el.clipboard.innerHTML = '<i class="far fa-clipboard"></i>';
            }, 2000);
        } catch (err) {
            // Fallback for older browsers
            const textArea = document.createElement('textarea');
            textArea.value = password;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand('copy');
            document.body.removeChild(textArea);
            
            this.showNotification('Password copied to clipboard!', 'success');
        }
    }

    // History Management
    addToHistory(password) {
        const timestamp = new Date().toLocaleTimeString();
        this.history.unshift({ password, timestamp });
        
        // Keep only last 10 passwords
        if (this.history.length > 10) {
            this.history = this.history.slice(0, 10);
        }
        
        this.saveHistory();
        this.renderHistory();
    }

    renderHistory() {
        const el = this.getElements();
        
        if (this.history.length === 0) {
            el.historyList.innerHTML = '<div class="history-item" style="justify-content: center; color: var(--gray);">No recent passwords</div>';
            return;
        }

        el.historyList.innerHTML = this.history.map((item, index) => `
            <div class="history-item">
                <span class="history-password" title="Generated at ${item.timestamp}">${item.password}</span>
                <div class="history-actions">
                    <button class="history-copy" onclick="quantumGenerator.copyHistoryPassword(${index})" title="Copy password">
                        <i class="far fa-copy"></i>
                    </button>
                </div>
            </div>
        `).join('');
    }

    copyHistoryPassword(index) {
        const password = this.history[index]?.password;
        if (password) {
            navigator.clipboard.writeText(password);
            this.showNotification('Password copied from history!', 'success');
        }
    }

    clearHistory() {
        if (this.history.length === 0) return;
        
        if (confirm('Are you sure you want to clear all password history?')) {
            this.history = [];
            this.saveHistory();
            this.renderHistory();
            this.showNotification('History cleared', 'success');
        }
    }

    // Configuration Management
    saveConfiguration() {
        const el = this.getElements();
        
        this.config = {
            length: parseInt(el.length.value),
            uppercase: el.uppercase.checked,
            lowercase: el.lowercase.checked,
            numbers: el.numbers.checked,
            symbols: el.symbols.checked,
            excludeSimilar: el.excludeSimilar.checked,
            allowRepeat: el.allowRepeat.checked
        };

        localStorage.setItem('quantumPasswordConfig', JSON.stringify(this.config));
        this.showNotification('Settings saved successfully!', 'success');
    }

    loadConfig() {
        const saved = localStorage.getItem('quantumPasswordConfig');
        if (saved) {
            this.config = JSON.parse(saved);
            this.applyConfig();
        }
    }

    applyConfig() {
        const el = this.getElements();
        
        if (this.config.length) {
            el.length.value = this.config.length;
            el.lengthValue.textContent = this.config.length;
        }
        if (typeof this.config.uppercase !== 'undefined') el.uppercase.checked = this.config.uppercase;
        if (typeof this.config.lowercase !== 'undefined') el.lowercase.checked = this.config.lowercase;
        if (typeof this.config.numbers !== 'undefined') el.numbers.checked = this.config.numbers;
        if (typeof this.config.symbols !== 'undefined') el.symbols.checked = this.config.symbols;
        if (typeof this.config.excludeSimilar !== 'undefined') el.excludeSimilar.checked = this.config.excludeSimilar;
        if (typeof this.config.allowRepeat !== 'undefined') el.allowRepeat.checked = this.config.allowRepeat;
    }

    // UI Interactions
    toggleAdvancedOptions() {
        const el = this.getElements();
        el.advancedContent.classList.toggle('expanded');
        el.advancedToggle.classList.toggle('rotated');
    }

    // Notification System
    showNotification(message, type = 'success') {
        const el = this.getElements();
        const notification = el.notification;
        
        notification.className = `notification ${type}`;
        notification.querySelector('.notification-text').textContent = message;
        notification.classList.add('show');

        // Auto hide after 3 seconds
        setTimeout(() => {
            notification.classList.remove('show');
        }, 3000);

        // Close button
        notification.querySelector('.notification-close').onclick = () => {
            notification.classList.remove('show');
        };
    }

    // Persistence
    saveHistory() {
        localStorage.setItem('quantumPasswordHistory', JSON.stringify(this.history));
    }

    loadHistory() {
        const saved = localStorage.getItem('quantumPasswordHistory');
        if (saved) {
            this.history = JSON.parse(saved);
            this.renderHistory();
        }
    }

    // Particles Background
    initParticles() {
        if (typeof particlesJS !== 'undefined') {
            particlesJS('particles-js', {
                particles: {
                    number: { value: 40, density: { enable: true, value_area: 800 } },
                    color: { value: "#6366f1" },
                    shape: { type: "circle" },
                    opacity: { value: 0.3, random: true },
                    size: { value: 2, random: true },
                    line_linked: {
                        enable: true,
                        distance: 120,
                        color: "#8b5cf6",
                        opacity: 0.2,
                        width: 1
                    },
                    move: {
                        enable: true,
                        speed: 1,
                        direction: "none",
                        random: true,
                        straight: false,
                        out_mode: "out",
                        bounce: false
                    }
                },
                interactivity: {
                    detect_on: "canvas",
                    events: {
                        onhover: { enable: true, mode: "repulse" },
                        onclick: { enable: true, mode: "push" },
                        resize: true
                    }
                }
            });
        }
    }

    // Export functionality (bonus)
    exportPasswords() {
        const data = {
            generated: new Date().toISOString(),
            passwords: this.history
        };
        
        const dataStr = JSON.stringify(data, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        
        const link = document.createElement('a');
        link.href = URL.createObjectURL(dataBlob);
        link.download = `quantum-passwords-${new Date().toISOString().split('T')[0]}.json`;
        link.click();
        
        this.showNotification('Passwords exported successfully!', 'success');
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    window.quantumGenerator = new QuantumPasswordGenerator();
});

// Console welcome message
console.log(`
%c
🔐 QUANTUM PASSWORD GENERATOR 🔐
                                 
✨ Features Activated:           
✓ Advanced password generation  
✓ Real-time strength analysis   
✓ Password history              
✓ Configuration persistence     
✓ Beautiful notifications       
✓ Keyboard shortcuts           
✓ Export functionality         
                                 
Stay secure! 🔒                  
`,
'color: #6366f1; font-family: "Courier New", monospace; font-weight: bold;'
);