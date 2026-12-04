import { VideoRTC } from './video-rtc.js';

/**
 * Extends VideoRTC dengan custom GUI.
 * - Info panel (status + mode) di pojok kanan atas.
 * - Video mengisi container dengan object-fit: contain (proporsi terjaga).
 * - Video internal dipaksa muted agar autoplay berhasil.
 */
class VideoStream extends VideoRTC {
    set divMode(value) {
        const el = this.querySelector('.mode');
        if (el) el.innerText = value;
        const st = this.querySelector('.status');
        if (st) st.innerText = '';
    }

    set divError(value) {
        const modeEl = this.querySelector('.mode');
        if (!modeEl || modeEl.innerText !== 'loading') return;
        modeEl.innerText = 'error';
        const st = this.querySelector('.status');
        if (st) st.innerText = value;
    }

    oninit() {
        console.debug('stream.oninit');
        super.oninit();

        this.innerHTML = `
        <style>
            :host {
                display: block;
                position: relative;
                width: 100%;
                height: 100%;
                background: #000;
            }
            .info {
                position: absolute;
                top: 0;
                left: 0;
                right: 0;
                padding: 12px;
                color: white;
                display: flex;
                justify-content: space-between;
                pointer-events: none;
                z-index: 2;
                font-family: monospace;
                font-size: 13px;
                text-shadow: 0 1px 3px rgba(0,0,0,0.8);
            }
            video {
                position: absolute;
                inset: 0;
                width: 100%;
                height: 100%;
                object-fit: contain;   /* jaga proporsi tanpa meregangkan */
                background: #000;
            }
        </style>
        <div class="info">
            <div class="status"></div>
            <div class="mode"></div>
        </div>
        `;

        const info = this.querySelector('.info');
        if (info && this.video) this.insertBefore(this.video, info);

        // Pastikan video internal muted agar autoplay diizinkan browser
        if (this.video) {
            this.video.muted = true;
            this.video.setAttribute('muted', '');
        }
    }

    onconnect() {
        console.debug('stream.onconnect');
        const result = super.onconnect();
        if (result) this.divMode = 'loading';
        return result;
    }

    ondisconnect() {
        console.debug('stream.ondisconnect');
        super.ondisconnect();
    }

    onopen() {
        console.debug('stream.onopen');
        const result = super.onopen();

        this.onmessage['stream'] = msg => {
            console.debug('stream.onmessge', msg);
            switch (msg.type) {
                case 'error':
                    this.divError = msg.value;
                    break;
                case 'mse':
                case 'hls':
                case 'mp4':
                case 'mjpeg':
                    this.divMode = msg.type.toUpperCase();
                    break;
            }
        };

        return result;
    }

    onclose() {
        console.debug('stream.onclose');
        return super.onclose();
    }

    onpcvideo(ev) {
        console.debug('stream.onpcvideo');
        super.onpcvideo(ev);

        if (this.pcState !== WebSocket.CLOSED) {
            this.divMode = 'RTC';
        }
    }
}

customElements.define('video-stream', VideoStream);