/** Edit external profile links and WhatsApp contact details here. */
const telegramHandle = "@sinfulsoule";
const telegram = {
  href: `https://t.me/${telegramHandle.slice(1)}`,
  display: telegramHandle,
};
const emailAddress = "monirhossen978889@gmail.com";
const email = {
  href: `mailto:${emailAddress}`,
  address: emailAddress,
};
const whatsappHref = "https://wa.me/8801874491006";

export const socialData = {
  telegram,
  email,
  whatsapp: {
    href: whatsappHref,
    displayNumber: "+880 1874-491006",
  },
  links: [
    {
      name: "Telegram",
      href: telegram.href,
      display: telegram.display,
      icon: "telegram",
    },
    {
      name: "Email",
      href: email.href,
      display: email.address,
      icon: "email",
    },
    {
      name: "Facebook",
      href: "https://www.facebook.com/share/1FJuor4DeV/",
      display: "Facebook",
      icon: "facebook",
    },
    {
      name: "Instagram",
      href: "https://www.instagram.com/monirofficialinsta?evlk=MXJxZzhqYThiNWFzNA==",
      display: "Instagram",
      icon: "instagram",
    },
    {
      name: "X",
      href: "https://x.com/MdmonirHos37819",
      display: "X",
      icon: "x",
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/md-monir-hosen-225419394?utm_source=share_via&utm_content=profile&utm_medium=member_android",
      display: "LinkedIn",
      icon: "linkedin",
    },
    {
      name: "YouTube",
      href: "https://youtube.com/@monirtechspot?si=HYkSXOBGA6XzYsdc",
      display: "YouTube",
      icon: "youtube",
    },
    {
      name: "WhatsApp",
      href: whatsappHref,
      display: "+880 1874-491006",
      icon: "whatsapp",
    },
  ],
} as const;
