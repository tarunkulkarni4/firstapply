export interface SourceBrand {
    id: string
    name: string
    logo?: string
}

export const primaryPlatforms: SourceBrand[] = [
    { id: 'linkedin', name: 'LinkedIn' },
    { id: 'wellfound', name: 'wellfound' },
    { id: 'naukri', name: 'naukri' },
    { id: 'indeed', name: 'indeed' },
]

export const additionalPlatforms: SourceBrand[] = [
    { id: 'glassdoor', name: 'Glassdoor' },
    { id: 'internshala', name: 'Internshala' },
    { id: 'foundit', name: 'foundit' },
    { id: 'cutshort', name: 'Cutshort' },
    { id: 'hirist', name: 'hirist' },
    { id: 'instahyre', name: 'Instahyre' },
    { id: 'unstop', name: 'Unstop' },
    { id: 'yc', name: 'Y Combinator' },
    { id: 'simplify', name: 'Simplify' },
    { id: 'ziprecruiter', name: 'ZipRecruiter' },
]

export const featuredCompanies: SourceBrand[] = [
    { id: 'google', name: 'Google' },
    { id: 'microsoft', name: 'Microsoft' },
    { id: 'amazon', name: 'Amazon' },
    { id: 'flipkart', name: 'Flipkart' },
    { id: 'razorpay', name: 'Razorpay' },
    { id: 'swiggy', name: 'Swiggy' },
    { id: 'zomato', name: 'Zomato' },
    { id: 'phonepe', name: 'PhonePe' },
    { id: 'cred', name: 'CRED' },
    { id: 'meesho', name: 'Meesho' },
    { id: 'atlassian', name: 'Atlassian' },
    { id: 'freshworks', name: 'Freshworks' },
]