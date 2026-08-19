"use strict";
// Shared constants for Liberty Electronics
Object.defineProperty(exports, "__esModule", { value: true });
exports.DEFAULT_BUSINESS_SETTINGS = exports.NIGERIAN_STATES = void 0;
exports.NIGERIAN_STATES = [
    'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno',
    'Cross River', 'Delta', 'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT - Abuja', 'Gombe',
    'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina', 'Kebbi', 'Kogi', 'Kwara', 'Lagos',
    'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers', 'Sokoto',
    'Taraba', 'Yobe', 'Zamfara'
];
exports.DEFAULT_BUSINESS_SETTINGS = {
    businessName: 'LIBERTY ELECTRONICS',
    tagline: 'Quality phones, accessories and electronics you can trust.',
    phone: '+234 803 123 4567',
    whatsapp: '+2348031234567',
    email: 'support@libertyelectronics.ng',
    address: 'Suite 12, Liberty Plaza, Computer Village, Ikeja',
    city: 'Ikeja',
    state: 'Lagos',
    operatingHours: 'Mon - Sat: 8:30 AM - 6:30 PM',
    socialLinks: {
        instagram: 'https://instagram.com/libertyelectronics',
        facebook: 'https://facebook.com/libertyelectronics',
        twitter: 'https://twitter.com/libertyelectronics',
        tiktok: 'https://tiktok.com/@libertyelectronics'
    },
    currency: 'NGN',
    currencySymbol: '₦',
    announcementBar: {
        enabled: true,
        text: '⚡ Free Delivery on orders over ₦50,000 in Lagos & Abuja! Fast Nationwide Dispatch.',
        link: '/shop'
    },
    deliveryZones: [
        {
            id: 'lagos-main',
            name: 'Lagos Mainland & Island',
            states: ['Lagos'],
            baseFee: 2500,
            estimatedDays: '1 - 2 Business Days',
            freeShippingThreshold: 50000
        },
        {
            id: 'abuja-fct',
            name: 'Abuja (FCT) & Nasarawa',
            states: ['FCT - Abuja', 'Nasarawa'],
            baseFee: 3500,
            estimatedDays: '2 - 3 Business Days',
            freeShippingThreshold: 60000
        },
        {
            id: 'south-west-east',
            name: 'South-West & South-East States',
            states: ['Ogun', 'Oyo', 'Osun', 'Ondo', 'Ekiti', 'Enugu', 'Anambra', 'Imo', 'Abia', 'Ebonyi', 'Rivers', 'Delta', 'Edo'],
            baseFee: 4500,
            estimatedDays: '3 - 4 Business Days',
            freeShippingThreshold: 80000
        },
        {
            id: 'north-others',
            name: 'Northern & Other States',
            states: ['Kaduna', 'Kano', 'Plateau', 'Kwara', 'Kogi', 'Benue', 'Niger', 'Bauchi', 'Borno', 'Gombe', 'Adamawa', 'Taraba', 'Yobe', 'Jigawa', 'Katsina', 'Kebbi', 'Sokoto', 'Zamfara', 'Cross River', 'Akwa Ibom', 'Bayelsa'],
            baseFee: 5500,
            estimatedDays: '3 - 5 Business Days',
            freeShippingThreshold: 100000
        }
    ],
    paymentSettings: {
        zzipiEnabled: true,
        sandboxMode: true
    }
};
