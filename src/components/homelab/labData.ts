export type LabDeviceId = 'ubuntu-dc' | 'vmnet8' | 'win10-client';

export interface LabDeviceInfo {
  id: LabDeviceId;
  label: string;
  role: string;
  summary: string;
  specs: { label: string; value: string }[];
}

export interface WalkthroughStep {
  step: number;
  title: string;
  focus: LabDeviceId | 'all';
  description: string;
}

export const LAB_CONFIG_ITEMS: { label: string; value: string }[] = [
  { label: 'Domain', value: 'cyberlab.internal' },
  { label: 'Realm', value: 'CYBERLAB.INTERNAL' },
  { label: 'Domain Controller', value: 'ubuntu-dc' },
  { label: 'Server OS', value: 'Ubuntu Server' },
  { label: 'Directory Service', value: 'Samba Active Directory' },
  { label: 'Client OS', value: 'Windows 10' },
  { label: 'Virtualization', value: 'VMware Workstation' },
  { label: 'Network', value: 'VMnet8 NAT' },
  { label: 'DNS', value: 'Samba Internal DNS' },
];

export const LAB_DEVICES: Record<LabDeviceId, LabDeviceInfo> = {
  'ubuntu-dc': {
    id: 'ubuntu-dc',
    label: 'ubuntu-dc',
    role: 'Domain Controller',
    summary:
      'Ubuntu Server running Samba Active Directory and Samba Internal DNS for my cyberlab.internal domain.',
    specs: [
      { label: 'Operating System', value: 'Ubuntu Server' },
      { label: 'Directory Service', value: 'Samba Active Directory' },
      { label: 'DNS', value: 'Samba Internal DNS' },
    ],
  },
  vmnet8: {
    id: 'vmnet8',
    label: 'VMnet8 NAT',
    role: 'Virtual Network',
    summary:
      'The VMware Workstation NAT virtual switch connecting the Windows 10 client and Ubuntu domain controller.',
    specs: [
      { label: 'Virtualization', value: 'VMware Workstation' },
      { label: 'Network', value: 'VMnet8 NAT' },
      { label: 'Domain', value: 'cyberlab.internal' },
    ],
  },
  'win10-client': {
    id: 'win10-client',
    label: 'Windows 10 Client',
    role: 'Domain Client',
    summary:
      'A Windows 10 virtual machine joined to cyberlab.internal to test DNS resolution and domain login.',
    specs: [
      { label: 'Operating System', value: 'Windows 10' },
      { label: 'Domain', value: 'cyberlab.internal' },
      { label: 'DNS', value: 'Samba Internal DNS' },
    ],
  },
};

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    step: 1,
    title: 'Windows Client',
    focus: 'win10-client',
    description:
      'The Windows 10 client looks up the cyberlab.internal domain so it can find the domain controller on the lab network.',
  },
  {
    step: 2,
    title: 'Virtual Network',
    focus: 'vmnet8',
    description:
      'The DNS request travels through the VMware VMnet8 NAT virtual network from the Windows 10 client toward ubuntu-dc.',
  },
  {
    step: 3,
    title: 'Ubuntu Domain Controller',
    focus: 'ubuntu-dc',
    description:
      'The Ubuntu Server handles DNS lookup and Active Directory requests using Samba AD and Samba Internal DNS.',
  },
  {
    step: 4,
    title: 'Domain Integration',
    focus: 'all',
    description:
      'The Windows 10 client joins cyberlab.internal and establishes a trust relationship with the Ubuntu domain controller.',
  },
];
