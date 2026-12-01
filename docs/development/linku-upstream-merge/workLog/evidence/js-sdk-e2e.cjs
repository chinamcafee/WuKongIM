'use strict';
// Integration proof for the merged JSSDK: two WKProto v6 clients against the
// merged WuKongIM 3.0.0 single-node cluster.
//   1. POST /user/token   (3.0.0 product API)
//   2. POST /channel/whitelist_add (Link-U fork-only person-channel gate)
//   3. CONNECT -> SEND -> SENDACK(reason=success) -> RECV (string messageSeq)
const crypto = require('node:crypto');
const sdk = require('/Users/changzechuan/WenchuanProjects/IMProjects/WuKongIMJSSDK/lib/wukongimjssdk.cjs.js');

const API = 'http://127.0.0.1:15001';
const WS = 'ws://127.0.0.1:15200';
const FLAG = 1;
const A_UID = 'jsalice';
const B_UID = 'jsbob';
const deviceId = () => 'wk1_' + crypto.randomBytes(20).toString('hex');
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function post(path, body) {
  const response = await fetch(API + path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  const text = await response.text();
  if (!response.ok) throw new Error(`${path} -> ${response.status} ${text}`);
  return text;
}

function createRuntime(uid) {
  const instance = sdk.WKSDK.create();
  Object.assign(instance.config, {
    addr: WS,
    uid,
    token: 'tok-' + uid,
    deviceID: deviceId(),
    deviceFlag: FLAG,
    protoVersion: 6,
  });
  // The fork fails closed without durable ingress handlers.
  instance.config.persistReceivedMessage = async () => undefined;
  instance.config.persistReceivedSendack = async () => undefined;
  return instance;
}

async function waitConnected(instance, label) {
  for (let attempt = 0; attempt < 150; attempt++) {
    if (instance.connectManager.status === sdk.ConnectStatus.Connected) return;
    await sleep(100);
  }
  throw new Error(`${label} did not connect (status=${instance.connectManager.status})`);
}

async function main() {
  // 1. tokens for both directions
  await post('/user/token', { uid: A_UID, token: 'tok-' + A_UID, device_flag: FLAG });
  await post('/user/token', { uid: B_UID, token: 'tok-' + B_UID, device_flag: FLAG });

  // 2. the fork gates person channels on the allowlist
  for (const [channelId, uid] of [[B_UID, A_UID], [A_UID, B_UID]]) {
    await post('/channel/whitelist_add', { channel_id: channelId, channel_type: 1, uids: [uid] });
  }

  const sender = createRuntime(A_UID);
  const receiver = createRuntime(B_UID);
  const received = [];
  const acks = [];
  receiver.chatManager.addMessageListener((message) => received.push(message));
  sender.chatManager.addMessageStatusListener((ack) => acks.push(ack));

  try {
    sender.connect();
    receiver.connect();
    await waitConnected(sender, 'sender');
    await waitConnected(receiver, 'receiver');

    const text = 'v6-e2e ' + Date.now();
    await sender.chatManager.send(new sdk.MessageText(text), new sdk.Channel(B_UID, sdk.ChannelTypePerson));

    for (let attempt = 0; attempt < 100 && (received.length === 0 || acks.length === 0); attempt++) {
      await sleep(100);
    }
    if (acks.length === 0) throw new Error('no SENDACK');
    if (received.length === 0) throw new Error('no RECV');

    const ack = acks[0];
    const message = received[0];
    if (ack.reasonCode !== sdk.ReasonCode.success) throw new Error('SENDACK reason=' + ack.reasonCode);
    if (message.content?.text !== text) throw new Error('payload mismatch: ' + JSON.stringify(message.content));
    if (message.fromUID !== A_UID) throw new Error('unexpected sender: ' + message.fromUID);
    if (typeof message.messageSeq !== 'string' || !/^\d+$/.test(message.messageSeq)) {
      throw new Error('messageSeq is not a canonical string: ' + JSON.stringify(message.messageSeq));
    }
    if (ack.messageSeq !== message.messageSeq) throw new Error('SENDACK/RECV sequence mismatch');

    console.log('JS_E2E_OK ' + JSON.stringify({
      connected: true,
      sendack: { reasonCode: ack.reasonCode, messageSeq: ack.messageSeq, clientMsgNo: ack.clientMsgNo },
      received: { fromUID: message.fromUID, messageSeq: message.messageSeq, seqType: typeof message.messageSeq, text: message.content.text },
      sendingQueueDrained: sender.chatManager.sendingQueues.size === 0,
    }));
  } finally {
    sender.destroy();
    receiver.destroy();
  }
}

main().then(() => process.exit(0)).catch((error) => {
  console.error('JS_E2E_FAIL ' + error.message);
  process.exit(1);
});
