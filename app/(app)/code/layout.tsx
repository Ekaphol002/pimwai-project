import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'ฝึกพิมพ์โค้ดออนไลน์ฟรี ฝึกพิมพ์สัญลักษณ์โปรแกรมเมอร์ & ใส่โค้ดเองได้',
  description:
    'เว็บฝึกพิมพ์โค้ดออนไลน์ฟรีสำหรับโปรแกรมเมอร์และนักเรียนนักศึกษา ซ้อมพิมพ์โค้ด PHP, JavaScript, TypeScript, Python, HTML, CSS ฝึกพิมพ์สัญลักษณ์ปีกกา วงเล็บ พร้อมเพิ่มชุดโค้ดของคุณเองและบันทึกไว้ในบัญชีอัตโนมัติ',
  keywords: [
    'ฝึกพิมพ์โค้ด',
    'ฝึกพิมพ์โค้ดออนไลน์ฟรี',
    'เว็บฝึกพิมพ์โค้ด',
    'ฝึกพิมพ์โค้ดภาษาไทย',
    'ฝึกพิมพ์โปรแกรม',
    'ฝึกพิมพ์สัญลักษณ์เขียนโค้ด',
    'ฝึกพิมพ์ดีดสำหรับโปรแกรมเมอร์',
    'ฝึกพิมพ์ Python ออนไลน์',
    'ฝึกพิมพ์ JavaScript TypeScript',
    'ฝึกพิมพ์ PHP HTML CSS',
    'ฝึกพิมพ์โค้ดใส่โค้ดเองได้',
    'ซ้อมพิมพ์โค้ดสอบปฏิบัติ',
    'ฝึกพิมพ์ปีกกา วงเล็บ โค้ด',
    'code typing practice online free',
    'typing practice for programmers',
    'coding typing test',
    'PIMWAI',
    'พิมพ์ไว'
  ],
  alternates: {
    canonical: 'https://pimwai.com/code'
  },
  openGraph: {
    title: 'ฝึกพิมพ์โค้ดออนไลน์ฟรี ใส่โค้ดเองได้ สำหรับโปรแกรมเมอร์ | PIMWAI (พิมพ์ไว)',
    description:
      'ฝึกพิมพ์โค้ดและสัญลักษณ์การเขียนโปรแกรมออนไลน์ฟรี รองรับการวางโค้ดของคุณเอง (PHP, JS, TS, Python, C++, Java) ปรับความเข้มตัวพิมพ์ตามได้ และบันทึกจุดที่พิมพ์อัตโนมัติ',
    url: 'https://pimwai.com/code',
    siteName: 'PIMWAI (พิมพ์ไว)',
    images: [
      {
        url: '/Bannerlink.png',
        width: 1200,
        height: 630,
        alt: 'โหมดฝึกพิมพ์โค้ดออนไลน์ฟรี PIMWAI สำหรับโปรแกรมเมอร์'
      }
    ],
    type: 'website',
    locale: 'th_TH'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ฝึกพิมพ์โค้ดออนไลน์ฟรี ใส่โค้ดเองได้ | PIMWAI (พิมพ์ไว)',
    description:
      'ซ้อมพิมพ์โค้ดและสัญลักษณ์เขียนโปรแกรมให้คล่องมือ เพิ่มโค้ดของคุณเองได้ ฟรีผ่านเว็บไม่ต้องติดตั้ง!',
    images: ['/Bannerlink.png']
  },
  robots: {
    index: true,
    follow: true
  }
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'WebApplication',
      name: 'โหมดฝึกพิมพ์โค้ดออนไลน์ฟรี (Code Typing Practice) - PIMWAI',
      url: 'https://pimwai.com/code',
      description:
        'เครื่องมือฝึกพิมพ์โค้ดออนไลน์ฟรีสำหรับโปรแกรมเมอร์ นักศึกษาไอที และผู้เตรียมสอบปฏิบัติเขียนโปรแกรม รองรับการเพิ่มโค้ดเอง ปรับระดับความเข้มตัวช่วยพิมพ์ตาม และวัด WPM พร้อมความแม่นยำ',
      applicationCategory: 'EducationalApplication',
      operatingSystem: 'Any (Web Browser)',
      inLanguage: ['th', 'en'],
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'THB',
        availability: 'https://schema.org/InStock'
      },
      publisher: {
        '@type': 'Organization',
        name: 'PIMWAI (พิมพ์ไว)',
        url: 'https://pimwai.com'
      }
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'หน้าแรก PIMWAI',
          item: 'https://pimwai.com'
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'ฝึกพิมพ์โค้ดออนไลน์ฟรี',
          item: 'https://pimwai.com/code'
        }
      ]
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'สามารถนำโค้ดของตัวเองมาวางเพื่อฝึกพิมพ์ได้ไหม?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ได้ครับ กดปุ่ม "+ ใส่โค้ดของคุณ" เพื่อวางโค้ดภาษาใดก็ได้ เช่น Python, JavaScript, TypeScript, PHP, C++, Java หรือ SQL และหากล็อกอินไว้ ระบบจะบันทึกชุดโค้ดลงในรหัสบัญชีของคุณให้อัตโนมัติ'
          }
        },
        {
          '@type': 'Question',
          name: 'โหมดความเข้มตัวพิมพ์ตาม (ปิด/อ่อน/ปานกลาง/คมชัด) ช่วยอะไร?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ช่วยให้ฝึกจำโครงสร้างโค้ดได้จริง โดยเริ่มจากระดับปานกลางหรือคมชัดสำหรับมือใหม่ และค่อยๆ ลดเป็นอ่อนหรือปิด (ซ่อนโค้ดต้นฉบับ) เพื่อซ้อมพิมพ์จากความจำก่อนสอบปฏิบัติ'
          }
        },
        {
          '@type': 'Question',
          name: 'ฝึกพิมพ์โค้ดช่วยเพิ่มความเร็วในการเขียนโปรแกรมจริงไหม?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ช่วยได้มากครับ เพราะการเขียนโค้ดใช้สัญลักษณ์พิเศษบ่อย เช่น {}, (), [], ;, =>, !== ซึ่งไม่ค่อยได้ใช้ในการพิมพ์ข้อความทั่วไป การซ้อมพิมพ์โค้ดโดยตรงจะช่วยสร้างความจำกล้ามเนื้อ (Muscle Memory) และลดการพิมพ์ผิด syntax'
          }
        }
      ]
    }
  ]
};

export default function CodePracticeLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {children}
    </>
  );
}
