import {VideoRTC} from './video-rtc.js';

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
        super.oninit();

        this.innerHTML = `
        <style>
            /* :host hanya berlaku di Shadow DOM; komponen ini memakai light DOM */
            video-stream {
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
                object-fit: contain;   /* jaga proporsi, tidak meregangkan */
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

        // Pastikan video internal muted agar autoplay berhasil
        if (this.video) {
            this.video.muted = true;
            this.video.setAttribute('muted', '');
        }
    }

    onconnect() {
        const result = super.onconnect();
        if (result) this.divMode = 'loading';
        return result;
    }

    ondisconnect() {
        super.ondisconnect();
    }

    onopen() {
        const result = super.onopen();

        this.onmessage['stream'] = msg => {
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
        return super.onclose();
    }

    onpcvideo(ev) {
        super.onpcvideo(ev);
        if (this.pcState !== WebSocket.CLOSED) {
            this.divMode = 'RTC';
        }
    }
}

customElements.define('video-stream', VideoStream);