import type { Metadata } from 'next';
import React from 'react';

export const metadata: Metadata = {
  title: 'เกมฝึกพิมพ์ดีด RPG หอคอยปราบบอส ออนไลน์ฟรี (ไทย & อังกฤษ)',
  description:
    'เล่นเกมฝึกพิมพ์ดีดออนไลน์ฟรี แนว Pixel RPG หอคอยปราบบอส ฝึกพิมพ์ภาษาไทยและอังกฤษ เลือกได้ 5 อาชีพ (อัศวิน นักดาบ นักธนู นักเวท นักฆ่า) สู้มอนสเตอร์ 12 ด่าน 72 ตัว พร้อมโหมดไร้ขีดจำกัด อัปเกรดสกิลถาวร และตารางอันดับโลก',
  keywords: [
    'เกมฝึกพิมพ์ดีด',
    'เกมฝึกพิมพ์ดีดออนไลน์ฟรี',
    'เกมฝึกพิมพ์ภาษาไทย',
    'เกมพิมพ์ดีดปราบบอส',
    'เกมพิมพ์เร็ว RPG',
    'เกมฝึกพิมพ์สัมผัส 10 นิ้ว',
    'เกมฝึกพิมพ์ไม่ต้องโหลด',
    'เกมพิมพ์คำสู้มอนสเตอร์',
    'เว็บเกมฝึกพิมพ์ภาษาไทย',
    'เกมฝึกพิมพ์อังกฤษ',
    'เกมพิมพ์ดีดเล่นฟรีในเว็บ',
    'หอคอยปราบบอส',
    'เกมฝึกพิมพ์ Pixel RPG',
    'เกมพิมพ์ดีดเก็บเลเวล',
    'boss tower typing game',
    'thai typing rpg game online free',
    'PIMWAI',
    'พิมพ์ไว'
  ],
  alternates: {
    canonical: 'https://pimwai.com/games/boss-tower'
  },
  openGraph: {
    title: 'เกมฝึกพิมพ์ดีด RPG หอคอยปราบบอส ออนไลน์ฟรี | PIMWAI (พิมพ์ไว)',
    description:
      'เกมฝึกพิมพ์ดีดภาษาไทย-อังกฤษแนว Pixel RPG เลือก 5 อาชีพ ไต่หอคอย 12 ด่าน ปราบมอนสเตอร์ 72 ตัว พร้อมโหมดไร้ขีดจำกัดและจัดอันดับ เล่นฟรีทันทีไม่ต้องโหลด!',
    url: 'https://pimwai.com/games/boss-tower',
    siteName: 'PIMWAI (พิมพ์ไว)',
    images: [
      {
        url: '/Bannerlink.png',
        width: 1200,
        height: 630,
        alt: 'เกมฝึกพิมพ์ดีด RPG หอคอยปราบบอส PIMWAI ออนไลน์ฟรี'
      }
    ],
    type: 'website',
    locale: 'th_TH'
  },
  twitter: {
    card: 'summary_large_image',
    title: 'เกมฝึกพิมพ์ดีด RPG หอคอยปราบบอส ออนไลน์ฟรี | PIMWAI',
    description:
      'ฝึกพิมพ์เร็วให้สนุกกว่าเดิมกับเกมพิมพ์ดีด Pixel RPG เลือก 5 อาชีพ อัปสกิลถาวร ไต่หอคอยปราบบอส ไทย-อังกฤษ ฟรีในเว็บ!',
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
      '@type': 'VideoGame',
      name: 'หอคอยปราบบอส (Boss Tower) - เกมฝึกพิมพ์ดีด Pixel RPG',
      url: 'https://pimwai.com/games/boss-tower',
      description:
        'เกมฝึกพิมพ์ดีดออนไลน์ฟรีแนว Pixel RPG รองรับภาษาไทยและภาษาอังกฤษ เลือก 5 สายอาชีพ สู้มอนสเตอร์ 12 ด่าน 72 ตัว อัปเกรดสกิลถาวร และไต่หอคอยไร้ขีดจำกัดพร้อมตารางจัดอันดับ',
      genre: ['Educational', 'Role-playing', 'Typing Game'],
      playMode: 'SinglePlayer',
      applicationCategory: 'Game',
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
          name: 'เกมฝึกพิมพ์ดีด หอคอยปราบบอส',
          item: 'https://pimwai.com/games/boss-tower'
        }
      ]
    },
    {
      '@type': 'FAQPage',
      mainEntity: [
        {
          '@type': 'Question',
          name: 'เกมฝึกพิมพ์ดีด หอคอยปราบบอส เล่นฟรีและไม่ต้องโหลดใช่ไหม?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'เล่นฟรี 100% ผ่านเว็บเบราว์เซอร์ได้ทันทีโดยไม่ต้องติดตั้งโปรแกรม รองรับทั้งคีย์บอร์ดภาษาไทยและภาษาอังกฤษ'
          }
        },
        {
          '@type': 'Question',
          name: 'ในเกมหอคอยปราบบอสมีกี่อาชีพ และต่างกันอย่างไร?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'มี 5 สายอาชีพให้เลือก ได้แก่ อัศวิน (เลือดเยอะมีโล่ คำกลาง), นักดาบ (ดาเมจแรงมาก คำยาว), นักธนู (คำสั้นพิมพ์รัวไว ปั่นคอมโบง่าย), นักเวท (ออกคำทองสตั้นบอสบ่อย 2 เท่า) และนักฆ่า (สายคริติคอลแรงและไว)'
          }
        },
        {
          '@type': 'Question',
          name: 'เล่นเกมฝึกพิมพ์ดีดโหมดนี้ได้ EXP แรงค์และติดอันดับไหม?',
          acceptedAnswer: {
            '@type': 'Answer',
            text: 'ได้ครับ เมื่อล็อกอินเข้าสู่ระบบ ทุกการจบรอบจะได้รับ EXP แรงค์คูณตามระดับแรงค์ปัจจุบัน นับ Streak รายวัน และบันทึกชั้นสูงสุดขึ้นตารางอันดับหอคอยปราบบอสอัตโนมัติ'
          }
        }
      ]
    }
  ]
};

export default function BossTowerLayout({ children }: { children: React.ReactNode }) {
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
