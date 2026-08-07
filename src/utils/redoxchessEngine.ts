class RedoxChessEngine {
  private engine: Worker | null = null;
  private onMoveCallback: ((move: string) => void) | null = null;
  private _isReady = false;
  private initResolve: (() => void) | null = null;

  get isReady() {
    return this._isReady;
  }

  private handleEngineMessage(raw: string) {
    const lines = raw
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean);

    for (const line of lines) {
      if (line === 'readyok' && !this._isReady) {
        this._isReady = true;
        this.initResolve?.();
        this.initResolve = null;
      }

      if (line.startsWith('bestmove')) {
        const move = line.split(/\s+/)[1];
        if (move && move !== '(none)' && this.onMoveCallback) {
          const cb = this.onMoveCallback;
          this.onMoveCallback = null;
          cb(move);
        }
      }
    }
  }

  async init() {
    return new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error('Chess engine init timeout'));
      }, 15000);

      this.initResolve = () => {
        clearTimeout(timeout);
        resolve();
      };

      try {
        this.engine = new Worker('/redoxchess.js');
      } catch (err) {
        clearTimeout(timeout);
        reject(err);
        return;
      }

      this.engine.onmessage = (event) => {
        const message =
          typeof event.data === 'string' ? event.data : String(event.data);
        this.handleEngineMessage(message);
      };

      this.engine.onerror = () => {
        clearTimeout(timeout);
        reject(new Error('Chess engine worker failed'));
      };

      this.send('uci');
      this.send('isready');
    });
  }

  private send(command: string) {
    if (this.engine) {
      this.engine.postMessage(command);
    }
  }

  setPosition(fen: string) {
    this.send(`position fen ${fen}`);
  }

  getBestMove(onMove: (move: string) => void, depth = 15) {
    this.onMoveCallback = onMove;
    this.send(`go depth ${depth}`);
  }

  stop() {
    this.send('stop');
  }

  quit() {
    if (this.engine) {
      this.send('quit');
      this.engine.terminate();
      this.engine = null;
    }
  }
}

export default RedoxChessEngine;
