hashCode = s => s.split('').reduce((a, b) => { a = ((a << 5) - a) + b.charCodeAt(0); return a & a }, 0);

// IndexedDB helpers
const DB_NAME = 'ssm_db';
const DB_VERSION = 1;
let db;

function openDB() {
    return new Promise((resolve, reject) => {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = (e) => {
            const db = e.target.result;
            if (!db.objectStoreNames.contains('contacts')) {
                const contacts = db.createObjectStore('contacts', { keyPath: 'id' });
                contacts.createIndex('name', 'name', { unique: false });
            }
            if (!db.objectStoreNames.contains('messages')) {
                const messages = db.createObjectStore('messages', { keyPath: 'id' });
                messages.createIndex('contactId', 'contactId', { unique: false });
                messages.createIndex('createdAt', 'createdAt', { unique: false });
            }
        };
        req.onsuccess = () => { db = req.result; resolve(db); };
        req.onerror = () => reject(req.error);
    });
}

function tx(store, mode = 'readonly') {
    return db.transaction(store, mode).objectStore(store);
}

async function addContact(name, key) {
    const id = crypto.randomUUID();
    await new Promise((res, rej) => {
        const req = tx('contacts', 'readwrite').add({ id, name, key });
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
    });
    return { id, name, key };
}

async function updateContact(contact) {
    await new Promise((res, rej) => {
        const req = tx('contacts', 'readwrite').put(contact);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
    });
}

async function getContacts() {
    return new Promise((res, rej) => {
        const req = tx('contacts').getAll();
        req.onsuccess = () => res(req.result || []);
        req.onerror = () => rej(req.error);
    });
}

async function deleteContact(id) {
    await new Promise((res, rej) => {
        const req = tx('contacts', 'readwrite').delete(id);
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
    });
}

async function addMessage(contactId, direction, plaintext, ciphertext) {
    const id = crypto.randomUUID();
    const createdAt = Date.now();
    await new Promise((res, rej) => {
        const req = tx('messages', 'readwrite').add({ id, contactId, direction, plaintext, ciphertext, createdAt });
        req.onsuccess = () => res();
        req.onerror = () => rej(req.error);
    });
    return { id, contactId, direction, plaintext, ciphertext, createdAt };
}

async function getMessages(contactId) {
    return new Promise((res, rej) => {
        const index = tx('messages').index('contactId');
        const req = index.getAll(IDBKeyRange.only(contactId));
        req.onsuccess = () => {
            const arr = (req.result || []).sort((a, b) => a.createdAt - b.createdAt);
            res(arr);
        };
        req.onerror = () => rej(req.error);
    });
}

async function exportContacts() {
    const contacts = await getContacts();
    return JSON.stringify(contacts, null, 2);
}

async function importContacts(jsonText) {
    let contacts;
    try { contacts = JSON.parse(jsonText); } catch { throw new Error('Invalid JSON'); }
    if (!Array.isArray(contacts)) throw new Error('Expected array of contacts');
    for (const c of contacts) {
        if (!c.id) c.id = crypto.randomUUID();
        await updateContact({ id: c.id, name: c.name || 'Unnamed', key: c.key || ('ssm_key_' + crypto.randomUUID()) });
    }
}

function ab2str(buf) {
    return String.fromCharCode.apply(null, new Uint16Array(buf));
}

function str2ab(str) {
    var buf = new ArrayBuffer(str.length * 2); // 2 bytes for each char
    var bufView = new Uint16Array(buf);
    for (var i = 0, strLen = str.length; i < strLen; i++) {
        bufView[i] = str.charCodeAt(i);
    }
    return buf;
}

function compress_string(uncompressed_string) {

    const cStringBuf = str2ab(uncompressed_string);

    console.log(cStringBuf);

    console.log(cStringBuf);

    return cStringBuf;

}

function decompress_string(compressed_string) {

    const cString = ab2str(compressed_string);

    console.log(cString);

    return cString;

}

function formatTime(ts) {
    try {
        return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
        return '';
    }
}

// Event listener for DOMContentLoaded event
document.addEventListener('DOMContentLoaded', async () => {
    await openDB();

    // Get the DOM elements
    const contactsList = document.getElementById('contacts_list');
    const addContactBtn = document.getElementById('add_contact_btn');
    const newContactNameInput = document.getElementById('new_contact_name');
    const exportBtn = document.getElementById('export_contacts_btn');
    const importBtn = document.getElementById('import_contacts_btn');
    const importFile = document.getElementById('import_contacts_file');
    const activeContactNameEl = document.getElementById('active_contact_name');
    const activeContactKeyInput = document.getElementById('active_contact_key_input');
    const copyKeyBtn = document.getElementById('copy_key_btn');
    const saveKeyBtn = document.getElementById('save_key_btn');
    const messagesEl = document.getElementById('messages');
    const composerInput = document.getElementById('composer_input');
    const sendBtn = document.getElementById('send_btn');
    const regenKeyBtn = document.getElementById('regen_key_btn');
    const inviteBtn = document.getElementById('invite_btn');
    const joinBtn = document.getElementById('join_btn');
    const rtcPanel = document.getElementById('rtc_panel');
    const rtcHideBtn = document.getElementById('rtc_hide_btn');
    const rtcDcState = document.getElementById('rtc_dc_state');
    const rtcLastError = document.getElementById('rtc_last_error');
    const rtcPingBtn = document.getElementById('rtc_ping_btn');
    const rtcOfferOut = document.getElementById('rtc_offer_out');
    const rtcOfferIn = document.getElementById('rtc_offer_in');
    const rtcAnswerOut = document.getElementById('rtc_answer_out');
    const rtcAnswerIn = document.getElementById('rtc_answer_in');
    const createOfferBtn = document.getElementById('create_offer_btn');
    const createAnswerBtn = document.getElementById('create_answer_btn');
    const acceptAnswerBtn = document.getElementById('accept_answer_btn');
    const rtcStatus = document.getElementById('rtc_status');
    const pasteEncryptedBtn = document.getElementById('paste_encrypted_btn');
    const pastePanel = document.getElementById('paste_panel');
    const pasteEncryptedInput = document.getElementById('paste_encrypted_input');
    const pasteSaveBtn = document.getElementById('paste_save_btn');
    const pasteCancelBtn = document.getElementById('paste_cancel_btn');

    let activeContact = null;
    let pc = null;
    let dc = null;
    let isInitiator = false;

    function setRtcStatus(s) { rtcStatus.textContent = s; }
    function setDcState(s) { if (rtcDcState) rtcDcState.textContent = 'DC: ' + s; }
    function setLastError(e) { if (rtcLastError) rtcLastError.textContent = e ? ('Err: ' + e) : ''; }

    function createPeer() {
        if (pc) { try { pc.close(); } catch {} }
        pc = new RTCPeerConnection({
            iceServers: [{ urls: ['stun:stun.l.google.com:19302'] }]
        });
        pc.onicecandidate = (ev) => {
            // Null candidate indicates ICE gathering complete for current description
            if (!ev.candidate && pc.localDescription) {
                if (pc.localDescription.type === 'offer') {
                    rtcOfferOut.value = JSON.stringify(pc.localDescription);
                } else if (pc.localDescription.type === 'answer') {
                    rtcAnswerOut.value = JSON.stringify(pc.localDescription);
                }
            }
        };
        pc.oniceconnectionstatechange = () => setRtcStatus('ICE: ' + pc.iceConnectionState);
        pc.onconnectionstatechange = () => setRtcStatus(pc.connectionState);
        pc.ondatachannel = (ev) => {
            dc = ev.channel;
            wireDataChannel();
        };
        setDcState('idle'); setLastError('');
    }

    function clearRtcFields() {
        rtcOfferOut.value = '';
        rtcOfferIn.value = '';
        rtcAnswerOut.value = '';
        rtcAnswerIn.value = '';
    }

    async function waitForIceGatheringComplete() {
        if (!pc) return;
        if (pc.iceGatheringState === 'complete') return;
        await new Promise((resolve) => {
            const check = () => {
                if (pc.iceGatheringState === 'complete') {
                    pc.removeEventListener('icegatheringstatechange', check);
                    resolve();
                }
            };
            pc.addEventListener('icegatheringstatechange', check);
            // Fallback: null candidate also signals end of gathering
            const onCandidate = (ev) => {
                if (!ev.candidate) {
                    pc.removeEventListener('icecandidate', onCandidate);
                    resolve();
                }
            };
            pc.addEventListener('icecandidate', onCandidate);
        });
    }

    function wireDataChannel() {
        if (!dc) return;
        dc.onopen = () => { setRtcStatus('Connected'); setDcState('open'); };
        dc.onclose = () => { setRtcStatus('Disconnected'); setDcState('closed'); };
        dc.onbufferedamountlow = () => setDcState('buffer low');
        dc.onerror = (e) => setLastError(String(e && e.message ? e.message : 'datachannel error'));
        dc.onmessage = async (ev) => {
            try {
                const payload = JSON.parse(ev.data);
                if (payload.type === 'msg' && activeContact) {
                    const cipher = payload.ciphertext;
                    const plaintext = decryptMessage(activeContact.key, cipher);
                    await addMessage(activeContact.id, 'in', plaintext, cipher);
                    await renderActiveContact();
                    return;
                }
            } catch (e) {
                console.warn('RTC message parse failed, raw:', ev.data, e);
                setLastError('parse failed');
            }
            // Fallback: treat incoming text as ciphertext directly
            if (activeContact) {
                const plaintext = decryptMessage(activeContact.key, String(ev.data));
                await addMessage(activeContact.id, 'in', plaintext, String(ev.data));
                await renderActiveContact();
            }
        };
    }

    inviteBtn.addEventListener('click', () => { rtcPanel.style.display = 'block'; clearRtcFields(); isInitiator = true; createPeer(); dc = pc.createDataChannel('chat'); wireDataChannel(); setRtcStatus('Ready to create offer'); setDcState('connecting'); });
    joinBtn.addEventListener('click', () => { rtcPanel.style.display = 'block'; clearRtcFields(); isInitiator = false; createPeer(); setRtcStatus('Paste remote offer, then create answer'); setDcState('connecting'); });
    rtcHideBtn.addEventListener('click', () => { rtcPanel.style.display = 'none'; });
    rtcPingBtn.addEventListener('click', async () => {
        if (!activeContact) { setLastError('no contact'); return; }
        if (!dc || dc.readyState !== 'open') { setLastError('dc not open'); return; }
        try {
            const sample = 'ping ' + new Date().toISOString();
            const cipher = encryptMessage(activeContact.key, sample);
            dc.send(JSON.stringify({ type: 'msg', ciphertext: cipher }));
            await addMessage(activeContact.id, 'out', sample, cipher);
            await renderActiveContact();
        } catch (e) {
            setLastError('ping failed');
        }
    });

    createOfferBtn.addEventListener('click', async () => {
        if (!pc) return; setRtcStatus('Creating offer…');
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        setRtcStatus('Gathering ICE candidates…');
        await waitForIceGatheringComplete();
        rtcOfferOut.value = JSON.stringify(pc.localDescription);
        setRtcStatus('Offer ready. Share it and wait for answer.');
    });

    createAnswerBtn.addEventListener('click', async () => {
        if (!pc) return;
        let remote;
        try { remote = JSON.parse(rtcOfferIn.value.trim()); } catch { alert('Invalid remote offer'); return; }
        await pc.setRemoteDescription(remote);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        setRtcStatus('Gathering ICE candidates…');
        await waitForIceGatheringComplete();
        rtcAnswerOut.value = JSON.stringify(pc.localDescription);
        setRtcStatus('Answer ready. Send back to inviter.');
    });

    acceptAnswerBtn.addEventListener('click', async () => {
        if (!pc) return;
        let remote;
        try { remote = JSON.parse(rtcAnswerIn.value.trim()); } catch { alert('Invalid remote answer'); return; }
        await pc.setRemoteDescription(remote);
        setRtcStatus('Connecting… If it stalls, ensure both sides pasted the final offer/answer after ICE completed. Some NATs require a TURN server.');
    });

    async function renderContacts() {
        const contacts = await getContacts();
        contactsList.innerHTML = '';
        contacts.forEach(c => {
            const div = document.createElement('div');
            div.className = 'contact' + (activeContact && activeContact.id === c.id ? ' active' : '');
            div.textContent = c.name;
            div.addEventListener('click', async () => { activeContact = c; await renderActiveContact(); });
            contactsList.appendChild(div);
        });
    }

    async function renderActiveContact() {
        activeContactNameEl.textContent = activeContact ? activeContact.name : 'No contact selected';
        activeContactKeyInput.value = activeContact ? activeContact.key : '';
        messagesEl.innerHTML = '';
        if (!activeContact) return;
        const msgs = await getMessages(activeContact.id);
        for (const m of msgs) {
            const bubble = document.createElement('div');
            bubble.className = 'msg ' + (m.direction === 'out' ? 'out' : 'in');
            bubble.dataset.ciphertext = m.ciphertext || '';
            bubble.title = 'Click to copy encrypted';
            const content = document.createElement('div');
            content.textContent = m.plaintext ?? '[encrypted]';
            bubble.appendChild(content);
            const meta = document.createElement('div');
            meta.className = 'small';
            meta.textContent = formatTime(m.createdAt);
            bubble.appendChild(meta);
            bubble.addEventListener('click', async () => {
                const ct = bubble.dataset.ciphertext;
                if (!ct) return;
                try {
                    await navigator.clipboard.writeText(ct);
                    bubble.classList.add('copied');
                    setTimeout(() => bubble.classList.remove('copied'), 1200);
                } catch (e) {
                    setLastError('copy failed');
                }
            });
            messagesEl.appendChild(bubble);
        }
        messagesEl.scrollTop = messagesEl.scrollHeight;
        renderContacts();
    }

    addContactBtn.addEventListener('click', async () => {
        const name = newContactNameInput.value.trim();
        if (!name) return;
        const key = 'ssm_key_' + crypto.randomUUID();
        const contact = await addContact(name, key);
        newContactNameInput.value = '';
        activeContact = contact;
        await renderContacts();
        await renderActiveContact();
    });

    sendBtn.addEventListener('click', async () => {
        if (!activeContact) return;
        const message = composerInput.value.trim();
        if (!message) return;
        const cipher = encryptMessage(activeContact.key, message);
        await addMessage(activeContact.id, 'out', message, cipher);
        composerInput.value = '';
        await renderActiveContact();
        if (dc && dc.readyState === 'open') {
            dc.send(JSON.stringify({ type: 'msg', ciphertext: cipher }));
        }
    });

    pasteEncryptedBtn.addEventListener('click', () => { pastePanel.style.display = 'block'; });
    pasteCancelBtn.addEventListener('click', () => { pasteEncryptedInput.value=''; pastePanel.style.display = 'none'; });
    pasteSaveBtn.addEventListener('click', async () => {
        if (!activeContact) return;
        const cipher = pasteEncryptedInput.value.trim();
        if (!cipher) return;
        const plaintext = decryptMessage(activeContact.key, cipher);
        await addMessage(activeContact.id, 'in', plaintext, cipher);
        pasteEncryptedInput.value=''; pastePanel.style.display = 'none';
        await renderActiveContact();
    });

    regenKeyBtn.addEventListener('click', async () => {
        if (!activeContact) return;
        activeContact.key = 'ssm_key_' + crypto.randomUUID();
        await updateContact(activeContact);
        await renderActiveContact();
    });

    copyKeyBtn.addEventListener('click', async () => {
        if (!activeContact) return;
        await navigator.clipboard.writeText(activeContact.key);
    });

    saveKeyBtn.addEventListener('click', async () => {
        if (!activeContact) return;
        const k = activeContactKeyInput.value.trim();
        if (!k) return;
        activeContact.key = k;
        await updateContact(activeContact);
        await renderActiveContact();
    });

    exportBtn.addEventListener('click', async () => {
        const data = await exportContacts();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'ssm_contacts.json';
        a.click(); URL.revokeObjectURL(url);
    });

    importBtn.addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', async () => {
        const file = importFile.files[0]; if (!file) return;
        const text = await file.text();
        try { await importContacts(text); await renderContacts(); await renderActiveContact(); }
        catch (e) { alert(e.message); }
        importFile.value = '';
    });

    await renderContacts();
    const contacts = await getContacts();
    if (contacts.length) { activeContact = contacts[0]; }
    await renderActiveContact();

    // Legacy UI removed in favor of messenger interface
});

// Function to perform ROT13 encryption
function rot13(message) {
    let result = '';
    for (let i = 0; i < message.length; i++) {
        let charCode = message.charCodeAt(i);
        if (charCode >= 65 && charCode <= 90) {
            result += String.fromCharCode(((charCode - 65 + 13) % 26) + 65);
        } else if (charCode >= 97 && charCode <= 122) {
            result += String.fromCharCode(((charCode - 97 + 13) % 26) + 97);
        } else {
            result += message.charAt(i);
        }
    }
    return result;
}

// Encode
function utoa(str) {
    return btoa(encodeURIComponent(str));
}
// Decode
function atou(str) {
    return decodeURIComponent(atob(str));
}

function encryptMessage(key, message) {

    const simpleCrypto = new SimpleCrypto(key);

    const hash = hashCode(key);

    const epoch = Date.now();

    const t1 = utoa('°t>°' + epoch + '°m>°' + message + '°h>°' + hash);

    const t2 = rot13(t1);

    const cipherText = simpleCrypto.encrypt(t2);

    const finalMessage = 'ssm_v1_' + cipherText;

    return finalMessage;
}

// Function to decrypt a message using a key
function decryptMessage(key, encryptedMessage) {

    let decipherText;

    const simpleCrypto = new SimpleCrypto(key);
    const encryptedMessageWithSSMInfoRemoved = encryptedMessage.replace('ssm_v1_', '');
    try {
        decipherText = simpleCrypto.decrypt(encryptedMessageWithSSMInfoRemoved);
    } catch (error) {
        alert(error.message);
    }

    const t1 = rot13(decipherText);

    const t2 = atou(t1);

    const t3 = t2.split('°h>°');

    let message = t3[0];

    const hash_from_message = t3[1];

    const hash_from_key = String(hashCode(key));

    console.log(hash_from_key, hash_from_message);

    if (hash_from_key !== String(hash_from_message)) {
        message = 'invalid_key';
        return message;
    }

    const epochTime = getEpochTimeFromMessage(message);

    const messageWithoutEpochTime = message.replace('°t>°' + epochTime + '°m>°', '');

    // Update optional message time input if present in DOM
    const messageTimeInput = document.getElementById('message_time');
    if (messageTimeInput && epochTime) {
        messageTimeInput.value = convertEpochToGermanDate(epochTime);
        messageTimeInput.value += ', ' + epochTime;
    }

    const finalMessage = messageWithoutEpochTime;

    return finalMessage;

}

// Function to convert epoch time to German date
function convertEpochToGermanDate(epochTime) {
    const date = new Date(epochTime);
    const options = { day: '2-digit', month: '2-digit', year: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' };
    const germanDate = date.toLocaleDateString('de-DE', options);
    return germanDate;
}

// Function to decrypt a message using a key
function getEpochTimeFromMessage(message) {
    const regex = /°t>°(\d+)°m>°/;
    const match = message.match(regex);
    if (match) {
        const epochTime = parseInt(match[1]);
        return epochTime;
    }
    return null;
}