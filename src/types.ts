export interface Account {
  id: string;
  address: string;
  password?: string;
  token?: string;
  createdAt: string;
}

export interface Message {
  id: string;
  from: { address: string; name: string };
  subject: string;
  intro: string;
  createdAt: string;
  isRead?: boolean;
}

export interface MessageDetail extends Message {
  text: string;
  html: string[];
}
