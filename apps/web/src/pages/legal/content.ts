export interface LegalDoc { title: string; updated: string; body: string }

const UPDATED = "Draft v0.1";

export const LEGAL: Record<string, LegalDoc> = {
  terms: {
    title: "Terms of Service",
    updated: UPDATED,
    body: `## 1. Acceptance
By creating an account or using FitFreakAI ("the Service") you agree to these Terms. If you do not agree, do not use the Service.

## 2. Eligibility
You must be **18 years or older** and legally able to enter a contract under Indian law. The Service is not intended for minors.

## 3. What the Service is
FitFreakAI provides general fitness, nutrition and wellness information and tools, including AI-generated plans. It is **not** a medical service and does not diagnose, treat, cure or prevent any disease. See the Medical Disclaimer.

## 4. Your account
Keep your credentials secure. You are responsible for activity under your account. Tell us promptly about unauthorised use.

## 5. Your AI provider keys
You may connect your own API key from a third-party AI provider. You are responsible for charges from that provider and for complying with its terms. We store keys encrypted and use them only to perform tasks you request.

## 6. User content and community
You keep ownership of content you post. You grant us a limited licence to host and display it as needed to run the Service. Do not post unlawful, abusive, sexually explicit, deceptive or infringing content, or content that promotes eating disorders or banned substances. We may remove content and suspend accounts that violate these rules. Report problems through the in-app report tool or the Grievance Officer.

## 7. Professionals and store
Professionals listed in the directory are independent; we do not employ them or provide medical care. Products sold in the store are subject to our refund and shipping policies and applicable law, including GST and FSSAI requirements.

## 8. Acceptable use
Do not misuse the Service, attempt unauthorised access, upload images of other people without consent, or use AI features to create misleading or harmful content.

## 9. Disclaimers and liability
The Service is provided "as is". To the extent permitted by law, we are not liable for indirect or consequential loss or for injury resulting from following a plan without appropriate medical advice. Nothing limits liability that cannot be limited by law.

## 10. Termination
You may delete your account at any time. We may suspend or terminate accounts for breach of these Terms.

## 11. Governing law and disputes
These Terms are governed by the laws of India. Courts at [city, to be confirmed] have jurisdiction, subject to applicable consumer-protection law.

## 12. Contact
Grievance Officer: [name, email, address — to be published]. We aim to acknowledge complaints within the period required by law.`,
  },

  privacy: {
    title: "Privacy Policy",
    updated: UPDATED,
    body: `This policy explains how FitFreakAI ("we") handles personal data under the **Digital Personal Data Protection Act, 2023** (DPDP Act) and the **Information Technology Act, 2000** with applicable rules.

## 1. Data we collect
- **Account data:** name, phone number, email, password hash.
- **Profile and health data:** age, height, weight, body measurements, goals, medical history you choose to share, mental-wellbeing check-ins, routine and habit details, food preferences.
- **Photos:** body photos you upload for plans and projections.
- **Activity data:** workout and meal logs, and data from wearables you connect.
- **Sensitive wellness data:** optional intimate-wellness information, kept separate with stricter controls.
- **Technical data:** device, log and security information.

## 2. Why we use it (purposes)
To create and adapt your plans, track progress, secure your account, provide support, process purchases, and improve the Service. We ask for **specific, informed consent** for each purpose that needs it, and you can withdraw consent at any time.

## 3. Third-party AI providers
When you connect your own AI provider, relevant data (for example, profile details or images needed for a task) is sent to that provider using your key. We minimise what is sent. Their handling is governed by their own terms; the app tells you what will be shared before you proceed.

## 4. Sharing
We do not sell personal data. We share data only with service providers (hosting, payments, messaging), professionals you choose to share with, and authorities where legally required.

## 5. Storage and security
Data is stored in India by default. We use encryption in transit and at rest, access controls and audit logging. No system is perfectly secure; we will notify affected users and the Data Protection Board as required by law.

## 6. Retention
We keep data while your account is active and delete or anonymise it after you request deletion, unless the law requires longer retention.

## 7. Your rights
You may access, correct, update and erase your data, withdraw consent, nominate another person to exercise rights on your behalf, and raise grievances. Use in-app settings (export and delete) or contact our Grievance Officer.

## 8. Children
The Service is for adults only (18+). We do not knowingly collect children's data.

## 9. Changes and contact
We will notify you of material changes. Grievance Officer / Data contact: [to be published].`,
  },

  "health-data-consent": {
    title: "Health Data Consent",
    updated: UPDATED,
    body: `Health, body and wellness information is sensitive. Before we process it we need your clear, separate consent.

## What you are consenting to
- Processing your questionnaire answers, measurements and logs to generate and adapt fitness and nutrition plans.
- Storing your body photos privately and, **only if you opt in**, using them to create illustrative AI projections.
- Syncing data from wearables or health apps you connect, only for the metrics you allow.
- Optional: sharing selected data with a professional you choose, for a limited time.
- Optional: processing intimate-wellness information, which needs its own separate consent.

## Using your own AI provider
If you use a third-party AI service with your API key, data needed for a task will be sent to that provider. You will see what is shared before each type of task.

## Your control
Each consent is a separate toggle. You can withdraw any consent in Settings at any time. Withdrawal stops future processing; it does not affect earlier lawful processing. You can export or delete your data whenever you like.

## Not medical care
Consent to process data does not make FitFreakAI a healthcare provider. See the Medical Disclaimer.

*A record of your consent (time, version and scope) is kept so you can review it.*`,
  },

  "medical-disclaimer": {
    title: "Medical Disclaimer",
    updated: UPDATED,
    body: `FitFreakAI provides **general fitness, nutrition and wellness information**. It is not a substitute for professional medical advice, diagnosis or treatment.

## Please note
- Always consult a qualified doctor before starting a new exercise or diet programme, particularly if you have a medical condition, are pregnant or postpartum, take medication, or have a history of injury or disordered eating.
- AI-generated content can be wrong or incomplete. Use judgement and stop any activity that causes pain, dizziness or distress.
- In an emergency, contact local emergency services immediately (in India, dial **112**). If you are in distress, helplines such as Tele-MANAS (**14416**) are available.
- Supplement and food guidance follows general principles and applicable FSSAI rules; it is not a cure or treatment claim.
- Projected images are illustrative only. Results vary by person and depend on many factors.
- Professionals listed in the directory are independent. Any consultation, including teleconsultation, is between you and them under applicable regulations such as the Telemedicine Practice Guidelines.
- Content in the optional intimate-wellness section is educational and does not replace consultation with a qualified clinician.`,
  },

  "ai-use": {
    title: "AI Use Disclosure",
    updated: UPDATED,
    body: `FitFreakAI uses artificial intelligence to generate content for you.

## Where AI is used
- Workout and diet plans, meal ideas and grocery lists.
- Coach chat replies and suggested plan changes.
- Optional meal-photo estimates.
- Optional illustrative physique projection images.

## How it works
- You connect your own AI provider and API key. Requests are sent to that provider on your behalf.
- Plans pass through rule-based safety checks (for example, calorie floors and condition-based limits), but AI can still make mistakes.
- Plan changes proposed by the coach are shown to you and applied **only after you approve** them.
- AI-generated images are labelled and watermarked as AI-generated and are illustrative, not predictions.

## Your choices
You can choose or change your provider, set spend limits, switch off image features, and give feedback on any AI response using the thumbs up/down and report buttons.`,
  },

  cookies: {
    title: "Cookie Policy",
    updated: UPDATED,
    body: `## What we use
- **Essential cookies and storage:** keep you signed in, protect against fraud, remember security settings. These are required for the Service.
- **Preference storage:** remembers choices such as theme, language and checklist progress.
- **Analytics (optional):** privacy-focused usage statistics, only if you accept. We do not use analytics or advertising trackers on health or wellness pages.

## Your choices
You can accept or decline optional cookies in the cookie banner and change your choice at any time. Blocking essential cookies may stop parts of the Service from working.

## Contact
Questions: [privacy contact to be published].`,
  },
};
