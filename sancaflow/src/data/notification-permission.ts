export type NotificationPermission='allowed'|'denied'|'prompt'|'unavailable';

export async function getNotificationPermission():Promise<NotificationPermission>{
 if(typeof Notification==='undefined')return 'unavailable';
 return Notification.permission==='granted'?'allowed':Notification.permission==='denied'?'denied':'prompt';
}

export async function authorizeNotifications():Promise<boolean>{
 if(typeof Notification==='undefined')throw Error('O navegador não permite notificações neste endereço.');
 return await Notification.requestPermission()==='granted';
}
