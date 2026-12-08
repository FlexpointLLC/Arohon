import type { Metadata } from 'next';
export { default } from '../page';

export const revalidate = 60;
export const metadata: Metadata = {
  title: { absolute: 'আরোহন: বাংলাদেশের রাইড শেয়ারিং অ্যাপ | বাইক, সিএনজি, কার' },
  description: 'আরোহন রাইড শেয়ারিং অ্যাপে বাইক, সিএনজি, কার, মাইক্রো বা হায়েস বুক করুন। আগেই ভাড়া জানুন, যাচাই করা চালক, ঢাকা থেকে বাংলাদেশের ৬৪ জেলায়।',
  alternates: { canonical: '/bn', languages: { 'x-default': '/', en: '/', bn: '/bn' } },
};
