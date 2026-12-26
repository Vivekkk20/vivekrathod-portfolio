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
  badge: string;
  description: string;
  detail: string;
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
    role: 'Domain Controller · Ubuntu Server',
    summary:
      'Headless Ubuntu Server hosting Samba Active Directory Domain Services and Samba Internal DNS for the CYBERLAB.INTERNAL realm.',
    specs: [
      { label: 'Host', value: 'ubuntu-dc' },
      { label: 'Operating System', value: 'Ubuntu Server' },
      { label: 'Directory Service', value: 'Samba Active Directory' },
      { label: 'DNS Service', value: 'Samba Internal DNS' },
    ],
  },
  vmnet8: {
    id: 'vmnet8',
    label: 'VMnet8 NAT',
    role: 'Virtual Network · VMware Workstation',
    summary:
      'Isolated VMware Workstation NAT switch segment connecting the Windows 10 workstation and Ubuntu domain controller for controlled AD testing.',
    specs: [
      { label: 'Hypervisor', value: 'VMware Workstation' },
      { label: 'Virtual Switch', value: 'VMnet8 NAT' },
      { label: 'Domain Scope', value: 'cyberlab.internal' },
      { label: 'Role', value: 'Client-to-DC Routing' },
    ],
  },
  'win10-client': {
    id: 'win10-client',
    label: 'Windows 10 Client',
    role: 'Domain-Joined Workstation',
    summary:
      'Windows 10 virtual client joined to cyberlab.internal, resolving directory services through Samba Internal DNS for domain authentication.',
    specs: [
      { label: 'Operating System', value: 'Windows 10' },
      { label: 'Joined Domain', value: 'cyberlab.internal' },
      { label: 'DNS Resolver', value: 'Samba Internal DNS' },
      { label: 'Trust Status', value: 'Domain Member' },
    ],
  },
};

export const WALKTHROUGH_STEPS: WalkthroughStep[] = [
  {
    step: 1,
    title: 'Windows Client',
    focus: 'win10-client',
    badge: 'Domain Discovery',
    description:
      'The Windows 10 client initiates domain discovery for cyberlab.internal before joining or authenticating against Active Directory.',
    detail:
      'The workstation queries its configured DNS resolver to locate directory services inside the isolated VMware lab.',
  },
  {
    step: 2,
    title: 'Virtual Network',
    focus: 'vmnet8',
    badge: 'Simulated DNS Flow',
    description:
      'Simulated DNS lookup packets travel from the Windows 10 workstation across the VMware VMnet8 NAT virtual switch toward ubuntu-dc.',
    detail:
      'All packet motion is an educational visualization inside your browser — no real network requests are sent.',
  },
  {
    step: 3,
    title: 'Ubuntu Domain Controller',
    focus: 'ubuntu-dc',
    badge: 'Samba AD & DNS',
    description:
      'ubuntu-dc processes the request using Samba Internal DNS service records (SRV) and authenticates requests within the CYBERLAB.INTERNAL realm.',
    detail:
      'Samba Active Directory coordinates Kerberos realm identity, LDAP directory queries, and domain policy enforcement.',
  },
  {
    step: 4,
    title: 'Domain Integration',
    focus: 'all',
    badge: 'Machine Trust Established',
    description:
      'The Windows 10 workstation completes domain join with cyberlab.internal, establishing an active machine trust relationship with ubuntu-dc.',
    detail:
      'Bidirectional communication across VMnet8 NAT illustrates verified identity integration between client and controller.',
  },
];
