class RealisticDiceRoller {
    constructor() {
        this.dice = document.getElementById('dice');
        this.rollBtn = document.getElementById('rollBtn');
        this.resultValue = document.getElementById('resultValue');
        this.historyList = document.getElementById('historyList');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        
        this.isRolling = false;
        this.rollHistory = this.loadHistory();
        
        this.init();
    }

    init() {
        this.rollBtn.addEventListener('click', () => this.rollDice());
        this.clearHistoryBtn.addEventListener('click', () => this.clearHistory());
        
        // Raccourcis clavier
        document.addEventListener('keydown', (e) => {
            if (e.code === 'Space' && !this.isRolling) {
                e.preventDefault();
                this.rollDice();
            }
        });

        // Support tactile pour mobile
        let touchStartY = 0;
        this.dice.addEventListener('touchstart', (e) => {
            touchStartY = e.touches[0].clientY;
        });

        this.dice.addEventListener('touchend', (e) => {
            const touchEndY = e.changedTouches[0].clientY;
            const swipeDistance = touchStartY - touchEndY;
            
            if (swipeDistance > 50 && !this.isRolling) {
                this.rollDice();
            }
        });

        this.displayHistory();
    }

    async rollDice() {
        if (this.isRolling) return;

        this.isRolling = true;
        this.rollBtn.disabled = true;
        this.rollBtn.innerHTML = '<span class="button-text">Lancement...</span><span class="button-icon">🎲</span>';

        // Animation de lancement réaliste
        this.dice.classList.add('rolling');
        
        // Génération du résultat aléatoire
        const result = Math.floor(Math.random() * 6) + 1;
        
        // Attendre la fin de l'animation
        await this.sleep(1200);
        
        // Arrêter l'animation et afficher le résultat
        this.dice.classList.remove('rolling');
        this.showResult(result);
        
        // Enregistrer dans l'historique
        this.addToHistory(result);
        
        // Réactiver le bouton
        this.isRolling = false;
        this.rollBtn.disabled = false;
        this.rollBtn.innerHTML = '<span class="button-text">Lancer le dé</span><span class="button-icon">🎲</span>';
        
        // Animation de célébration pour les bons résultats
        if (result >= 5) {
            this.resultValue.classList.add('celebrate');
            setTimeout(() => {
                this.resultValue.classList.remove('celebrate');
            }, 600);
        }
    }

    showResult(number) {
        // Supprimer toutes les classes de résultat précédentes
        this.dice.classList.remove('show-1', 'show-2', 'show-3', 'show-4', 'show-5', 'show-6');
        
        // Ajouter la classe correspondant au résultat
        this.dice.classList.add(`show-${number}`);
        
        // Afficher le résultat
        this.resultValue.textContent = number;
        this.resultValue.style.background = this.getResultColor(number);
    }

    getResultColor(number) {
        const colors = {
            1: '#ef4444', // Rouge
            2: '#f97316', // Orange
            3: '#eab308', // Jaune
            4: '#22c55e', // Vert
            5: '#3b82f6', // Bleu
            6: '#8b5cf6'  // Violet
        };
        return colors[number] || '#6b7280';
    }

    addToHistory(result) {
        const timestamp = new Date();
        const historyItem = {
            result: result,
            timestamp: timestamp.toISOString(),
            displayTime: this.formatTime(timestamp)
        };

        this.rollHistory.unshift(historyItem);
        
        // Garder seulement les 50 derniers lancers
        if (this.rollHistory.length > 50) {
            this.rollHistory = this.rollHistory.slice(0, 50);
        }

        this.saveHistory();
        this.displayHistory();
    }

    displayHistory() {
        if (this.rollHistory.length === 0) {
            this.historyList.innerHTML = '<div class="no-history">Aucun lancer pour le moment</div>';
            return;
        }

        const historyHTML = this.rollHistory.map(item => `
            <div class="history-item">
                <span class="roll-number" style="color: ${this.getResultColor(item.result)}">${item.result}</span>
                <span class="roll-time">${item.displayTime}</span>
            </div>
        `).join('');

        this.historyList.innerHTML = historyHTML;
    }



    clearHistory() {
        if (this.rollHistory.length === 0) return;
        
        if (confirm('Êtes-vous sûr de vouloir effacer tout l\'historique ?')) {
            this.rollHistory = [];
            this.saveHistory();
            this.displayHistory();
            
            // Animation de confirmation
            this.clearHistoryBtn.style.background = '#22c55e';
            this.clearHistoryBtn.textContent = 'Effacé !';
            setTimeout(() => {
                this.clearHistoryBtn.style.background = '#ef4444';
                this.clearHistoryBtn.textContent = 'Effacer';
            }, 1000);
        }
    }

    formatTime(date) {
        const now = new Date();
        const diffMs = now - date;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHours = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'À l\'instant';
        if (diffMins < 60) return `Il y a ${diffMins}min`;
        if (diffHours < 24) return `Il y a ${diffHours}h`;
        if (diffDays < 7) return `Il y a ${diffDays}j`;
        
        return date.toLocaleDateString('fr-FR', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    saveHistory() {
        try {
            localStorage.setItem('diceRollHistory', JSON.stringify(this.rollHistory));
        } catch (e) {
            console.warn('Impossible de sauvegarder l\'historique:', e);
        }
    }

    loadHistory() {
        try {
            const saved = localStorage.getItem('diceRollHistory');
            if (saved) {
                const parsed = JSON.parse(saved);
                // Convertir les timestamps en objets Date pour le formatage
                return parsed.map(item => ({
                    ...item,
                    displayTime: this.formatTime(new Date(item.timestamp))
                }));
            }
        } catch (e) {
            console.warn('Impossible de charger l\'historique:', e);
        }
        return [];
    }

    sleep(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}

// Classe pour les améliorations UX
class DiceUXEnhancements {
    constructor(diceRoller) {
        this.diceRoller = diceRoller;
        this.init();
    }

    init() {
        this.addVisualFeedback();
        this.addAccessibility();
        this.addPerformanceOptimizations();
    }

    addVisualFeedback() {
        // Effet de clic sur le bouton
        this.diceRoller.rollBtn.addEventListener('mousedown', () => {
            this.diceRoller.rollBtn.style.transform = 'scale(0.95)';
        });

        this.diceRoller.rollBtn.addEventListener('mouseup', () => {
            this.diceRoller.rollBtn.style.transform = 'scale(1)';
        });
    }

    addAccessibility() {
        // ARIA labels
        this.diceRoller.dice.setAttribute('aria-label', 'Dé à six faces');
        this.diceRoller.rollBtn.setAttribute('aria-label', 'Lancer le dé (Espace)');
        
        // Focus visible
        this.diceRoller.rollBtn.addEventListener('focus', () => {
            this.diceRoller.rollBtn.style.outline = '3px solid #4f46e5';
            this.diceRoller.rollBtn.style.outlineOffset = '2px';
        });

        this.diceRoller.rollBtn.addEventListener('blur', () => {
            this.diceRoller.rollBtn.style.outline = 'none';
        });

        // Annonce du résultat pour les lecteurs d'écran
        const originalAddToHistory = this.diceRoller.addToHistory.bind(this.diceRoller);
        this.diceRoller.addToHistory = (result) => {
            originalAddToHistory(result);
            
            // Créer une annonce accessible
            const announcement = document.createElement('div');
            announcement.setAttribute('aria-live', 'polite');
            announcement.setAttribute('aria-atomic', 'true');
            announcement.style.position = 'absolute';
            announcement.style.left = '-10000px';
            announcement.textContent = `Résultat du lancer : ${result}`;
            
            document.body.appendChild(announcement);
            setTimeout(() => document.body.removeChild(announcement), 1000);
        };
    }

    addPerformanceOptimizations() {
        // Préchargement des animations
        const style = document.createElement('style');
        style.textContent = `
            .dice * {
                will-change: transform;
            }
            .dice.rolling {
                will-change: transform;
            }
        `;
        document.head.appendChild(style);

        // Optimisation des reflows
        let resizeTimeout;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimeout);
            resizeTimeout = setTimeout(() => {
                // Recalculer les positions si nécessaire
                this.diceRoller.updateStats();
            }, 250);
        });
    }
}

// Initialisation au chargement de la page
document.addEventListener('DOMContentLoaded', () => {
    const diceRoller = new RealisticDiceRoller();
    const uxEnhancements = new DiceUXEnhancements(diceRoller);
    
    // Message de bienvenue
    console.log('🎲 Dé 3D Réaliste chargé avec succès !');
    console.log('💡 Utilisez la barre d\'espace pour lancer rapidement');
    console.log('📱 Sur mobile, glissez vers le haut sur le dé');
});