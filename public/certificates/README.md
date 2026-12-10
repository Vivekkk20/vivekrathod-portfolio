# Certificate Files — Upload Here

Place your original certificate files (PDF, PNG, JPG) in this directory.
The filenames must match the `originalFile` paths in `src/data/portfolioData.ts`.

## Expected Filenames

| ID | Expected filename |
|---|---|
| `deloitte-cyber` | `deloitte-cyber.pdf` |
| `cuh-ai-cyber-conclave` | `cuh-ai-cyber-conclave.pdf` |
| `mastercard-cyber` | `mastercard-cyber.pdf` |
| `thm-aoc-2023` | `thm-aoc-2023.png` |
| `cyber-ninja-bootcamp` | `cyber-ninja-bootcamp.pdf` |
| `opswat-icip` | `opswat-icip.pdf` |
| `cuh-offensive-sec` | `cuh-offensive-sec.pdf` |
| `aig-shields-up` | `aig-shields-up.pdf` |
| `datacom-soc` | `datacom-soc.pdf` |
| `thm-hacker-holidays` | `thm-hacker-holidays.png` |
| `tata-cyber-analyst` | `tata-cyber-analyst.pdf` |
| `tech-mahindra-cyber` | `tech-mahindra-cyber.pdf` |
| `cba-intro-cyber` | `cba-intro-cyber.pdf` |
| `vodafone-cyber` | `vodafone-cyber.pdf` |
| `hp-life-awareness` | `hp-life-awareness.pdf` |
| `cisco-networking-basics` | `cisco-networking-basics.pdf` |
| `fortinet-threat-landscape` | `fortinet-threat-landscape.pdf` |
| `cisco-intro-cyber` | `cisco-intro-cyber.pdf` |

## How to activate a certificate

After copying a file here (e.g. `deloitte-cyber.pdf`), open `src/data/portfolioData.ts`
and uncomment the `originalFile` line for that certificate:

```ts
// Before (inactive):
// originalFile: '/certificates/deloitte-cyber.pdf',  ← Upload file here to enable

// After (active):
originalFile: '/certificates/deloitte-cyber.pdf',
```

Then run `npm run build` and the viewer will automatically show the real document.
