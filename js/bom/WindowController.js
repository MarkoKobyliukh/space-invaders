/**
 * Responsibilities: Manage BOM hooks (visibility auto-paste, document title, resize)
 * Imports: None
 * Exports: WindowController
 */

export class WindowController {
    /**
     * @param {Object} handlers
     * @param {Function} handlers.onPauseChange - Called with 'true' when tab hides, 'false' when visible
     * @param {string} [handlers.baseTitle] - Default browser tab title
     */

    constructor({onPauseChange, baseTitle = 'BrAwSer - Alien Grid'}) {
        this.onPauseChange = onPauseChange;
        this.baseTitle = baseTitle;

        // Bind handlers once so removeEventListener can clean them up cleanly if needed
        this.handleVisibilityChange = this.handleVisibilityChange.bind(this);
        this.handleBeforeUnload = this.handleBeforeUnload.bind(this);
    }

    /**
     *  Attaches BOM listeners to 'document' and 'window'
     */

    mount() {
        document.addEventListener('visibilitychange', this.handleVisibilityChange);
        window.addEventListener('beforeunload', this.handleBeforeUnload);
    }

    /**
     * Detaches BOM listeners
     */

    unmount(){
        document.removeEventListener('visibilitychange', this.handleVisibilityChange);
        window.removeEventListener('beforeunload', this.handleBeforeUnload);
    }

    handleVisibilityChange() {
        // Auto-pause when the user switches tabs or minimizes the browser window
        this.onPauseChange?.(document.hidden);
    }

    handleBeforeUnload() {
        // Placeholder hook: ensures clean listener teardown if extended with localStorage later
        this.unmount();
    }

    /**
     * Updates the browser tab title via the BOM so score/state is visible in the tab bar
     */

    setTitle({score, isGameOver, isPaused}) {
        if (isGameOver) {
            document.title = `Game Over ${score} | ${this.baseTitle}`;
        } else if (isPaused) {
            document.title = `Paused | ${this.baseTitle}`;
        } else {
            document.title = `Score: ${score} | ${this.baseTitle}`;
        }
    }
}