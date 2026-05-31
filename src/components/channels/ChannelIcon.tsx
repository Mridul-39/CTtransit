import { Globe, Radio, Mail, MessageCircle, Smartphone } from 'lucide-react';
import type { ChannelType } from '../../data/types';

const ICONS: Record<ChannelType, typeof Globe> = {
  website: Globe,
  gtfs_rt: Radio,
  email_sms: Mail,
  twitter: MessageCircle,
  push: Smartphone,
};

export function ChannelIcon({ type, size = 18 }: { type: ChannelType; size?: number }) {
  const Icon = ICONS[type];
  return <Icon size={size} />;
}
