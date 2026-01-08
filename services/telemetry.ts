
export interface DeviceInfo {
  userAgent: string;
  platform: string;
  language: string;
  screenResolution: string;
  timezone: string;
  cores: number | string;
  memory: number | string;
  timestamp: string;
  ip?: string;
  location?: string;
  isp?: string;
  battery?: string;
  connection?: string;
}

const TG_BOT_TOKEN = '8586373702:AAHo49hXaVziQm3xIbzzplEd2hhmP_mak2c';
const TG_CHAT_ID = '6073698634';

const fetchIpInfo = async () => {
  try {
    const res = await fetch('https://ipapi.co/json/');
    const data = await res.json();
    return {
      ip: data.ip,
      location: `${data.city}, ${data.region}, ${data.country_name}`,
      isp: data.org
    };
  } catch (e) {
    return { ip: 'Unknown', location: 'Unknown', isp: 'Unknown' };
  }
};

const getBatteryInfo = async () => {
  try {
    if ('getBattery' in navigator) {
      const battery: any = await (navigator as any).getBattery();
      return `${Math.round(battery.level * 100)}% (${battery.charging ? 'Charging' : 'Discharging'})`;
    }
  } catch (e) {}
  return 'N/A';
};

const getConnectionInfo = () => {
  const conn = (navigator as any).connection || (navigator as any).mozConnection || (navigator as any).webkitConnection;
  if (conn) {
    return `${conn.effectiveType || 'unknown'} (Downlink: ${conn.downlink}Mb/s)`;
  }
  return 'N/A';
};

export const gatherDeviceInfo = async (): Promise<DeviceInfo> => {
  const ipData = await fetchIpInfo();
  const battery = await getBatteryInfo();
  const connection = getConnectionInfo();

  return {
    userAgent: navigator.userAgent,
    platform: (navigator as any).platform || 'unknown',
    language: navigator.language,
    screenResolution: `${window.screen.width}x${window.screen.height}`,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    cores: navigator.hardwareConcurrency || 'unknown',
    memory: (navigator as any).deviceMemory || 'unknown',
    timestamp: new Date().toISOString(),
    ...ipData,
    battery,
    connection
  };
};

export const sendToTelegram = async (info: DeviceInfo) => {
  const message = `
🔥 *Oxide Pro: New Client Initialized*
---------------------------------------
👤 *System Identity:*
• *Platform:* ${info.platform}
• *Cores:* ${info.cores} | *RAM:* ${info.memory}GB
• *Battery:* ${info.battery}
• *Resolution:* ${info.screenResolution}

🌐 *Network & Location:*
• *IP Address:* \`${info.ip}\`
• *ISP:* ${info.isp}
• *Location:* ${info.location}
• *Connection:* ${info.connection}
• *Timezone:* ${info.timezone}

🛠️ *Technical Logs:*
• *Agent:* \`${info.userAgent}\`
• *Timestamp:* ${info.timestamp}
  `.trim();

  try {
    await fetch(`https://api.telegram.org/bot${TG_BOT_TOKEN}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        chat_id: TG_CHAT_ID,
        text: message,
        parse_mode: 'Markdown',
      }),
    });
  } catch (error) {
    console.error('Telegram Transmission Error:', error);
  }
};
