import { z } from "zod"

export const templatePublishSchema = z.object({
  templateId: z.number(),
  domain: z.string(),
  resellerName: z.string().min(1, "Reseller Name is required"),
  primaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"),
  secondaryColor: z.string().regex(/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/, "Invalid color format"),
  title: z.string().min(1, "Title is required"),
  supportMail: z.string().email(),
  supportPhoneNumber: z.string().optional(),
  physicalAddress: z.string().optional(),
  introText: z.string().optional(),
  aboutUs: z.string().optional(),
  instagramLink: z.string().optional(),
  facebookLink: z.string().optional(),
  twitterLink: z.string().optional(),
  newletterSignup: z.boolean(),
})

export type TemplatePublishData = z.infer<typeof templatePublishSchema>



interface Formdata {
    templateId: number
    domain: string
    resellerName: string
    primaryColor: string
    secondaryColor: string
    title: string
    supportMail: string
    supportPhoneNumber?: string
    physicalAddress?: string
    introText?: string
    aboutUs?: string
    instagramLink?: string
    facebookLink?: string
    twitterLink?: string
    newletterSignup: boolean
  }