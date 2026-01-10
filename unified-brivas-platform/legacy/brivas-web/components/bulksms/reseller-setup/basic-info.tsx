// 'use client'

// import { useState } from 'react'
// import { Input } from '@/components/ui/input'
// import { Button } from '@/components/ui/button'
// import { Label } from '@/components/ui/label'
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
// import { Info } from 'lucide-react'

// export default function Basicinfo() {
//   const [formData, setFormData] = useState({
//     resellerName: '',
//     websiteTitle: '',
//     supportEmail: '',
//     supportPhone: '',
//     physicalAddress: '',
//     primaryColor: '#184DFA',
//     secondaryColor: '#F39C12'
//   })

//   const handleSubmit = (e: React.FormEvent) => {
//     e.preventDefault()
//     // Handle form submission
//     console.log(formData)
//   }

//   return (
//     <div className="min-h-screen p-4 md:p-8 ">
//       <Card className="max-w-4xl mx-auto">
//         <CardHeader>
//         <h1 className="text-2xl font-medium ">Customize Your Reseller Platform</h1>
//           <CardDescription className='text-sm text-[#787878]'>
//             Fill out the form below to define the content and layout of your reseller website. Our team will configure it based on your preferences.
//           </CardDescription>
//         </CardHeader>
//         <CardContent>
//           <form onSubmit={handleSubmit} className="space-y-8">
//             {/* Basic Information */}
//             <div className="space-y-6">
//               <h2 className="text-xl font-medium">Basic Information</h2>
              
//               <div className=" flex flex-col space-y-2">
//                 <Label htmlFor ="resellerName" className='font-bold text-sm'>Reseller name</Label>
//                 <input
//                   id="resellerName"
//                   value={formData.resellerName}
//                   onChange={(e) => setFormData({ ...formData, resellerName: e.target.value })}
//                   placeholder=""
//                   className='w-[540px] h-[30px] border p-2'
//                 />
//                 <p className="text-xs text-muted-foreground">
//                   Enter the name of your business or brand to be displayed on <br/>the website.<span className='text-green-600 text-xs'>Example "SwiftText Solutions"</span>
//                 </p>
//               </div>

//               <div className="flex flex-col space-y-2">
//                 <Label htmlFor="websiteTitle" className='font-bold text-sm'>Website title</Label>
//                 <input
//                   id="websiteTitle"
//                   value={formData.websiteTitle}
//                   onChange={(e) => setFormData({ ...formData, websiteTitle: e.target.value })}
//                   placeholder=""
//                   className='w-[540px] h-[30px] border p-2'
//                 />
//                 <p className="text-xs text-muted-foreground">
//                   The main heading displayed on the homepage of your website.<br/><span className='text-green-600 text-xs'>Example "Reliable Bulk SMS Services for Every Business"</span> 
//                 </p>
//               </div>
//             </div>

//             {/* Contact Information */}
//             <div className="space-y-6">
//               <h2 className="text-xl font-semibold">Contact information</h2>
              
//               <div className="grid gap-6 md:grid-cols-2">
//                 <div className="space-y-2">
//                   <Label htmlFor="supportEmail" className='font-bold text-sm'>Customer Support Email</Label>
//                   <Input
//                     id="supportEmail"
//                     type="email"
//                     value={formData.supportEmail}
//                     onChange={(e) => setFormData({ ...formData, supportEmail: e.target.value })}
//                     placeholder=""
//                     style={{ borderRadius: 0 }}
//                     className='w-[300px] h-[30px] border'
//                   />
//                   <p className="text-sm text-muted-foreground">Email address for customer inquiries</p>
//                 </div>

//                 <div className="space-y-2">
//                   <Label htmlFor="supportPhone" className='font-bold text-sm'>Customer Support Phone Number (optional)</Label>
//                   <input
//                     id="supportPhone"
//                     type="tel"
//                     value={formData.supportPhone}
//                     onChange={(e) => setFormData({ ...formData, supportPhone: e.target.value })}
//                     placeholder=""
//                     style={{ borderRadius: 0 }}
//                     className='w-[300px] h-[30px] border'
//                   />
//                   <p className="text-sm text-muted-foreground">Phone number for customer support calls</p>
//                 </div>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="physicalAddress" className='font-bold text-sm'>Physical Address (optional)</Label>
//                 <input
//                   id=""
//                   value={formData.physicalAddress}
//                   onChange={(e) => setFormData({ ...formData, physicalAddress: e.target.value })}
//                   placeholder=""
//                   className='w-[540px] h-[30px] border p-2'
//                 />
//                 <p className="text-sm text-muted-foreground">Include your office or store address</p>
//               </div>
//             </div>

//             {/* Color Selection */}
//             <div className="space-y-6">
//               <h2 className="text-xl font-semibold">Color selection</h2>
              
//               <div className="grid gap-6 md:grid-cols-2">
//                 <div className="space-y-2">
//                   <Label htmlFor="primaryColor">Primary color</Label>
//                   <div className="flex gap-2">
//                     <Input
//                       id="primaryColor"
//                       type="color"
//                       value={formData.primaryColor}
//                       onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
//                       className="w-10 h-8 p-1 border"
//                     />
//                     <input
//                       value={formData.primaryColor.toUpperCase()}
//                       onChange={(e) => setFormData({ ...formData, primaryColor: e.target.value })}
//                       className="font-mono w-[300px] h-[30px] border"
//                     />
//                   </div>
//                   <p className="text-sm text-muted-foreground">Choose a primary color for your website theme</p>
//                 </div>

//                 <div className="space-y-2">
//                   <Label htmlFor="secondaryColor">Secondary color</Label>
//                   <div className="flex gap-2">
//                     <Input
//                       id="secondaryColor"
//                       type="color"
//                       value={formData.secondaryColor}
//                       onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
//                       className="w-10 h-8 p-1 border"
//                     />
//                     <Input
//                       value={formData.secondaryColor.toUpperCase()}
//                       onChange={(e) => setFormData({ ...formData, secondaryColor: e.target.value })}
//                       className="font-mono w-[300px] h-[30px] boder"
//                     />
//                   </div>
//                   <p className="text-sm text-muted-foreground">Choose a secondary color for your website theme</p>
//                 </div>
//               </div>
//             </div>
//           </form>
//         </CardContent>
//       </Card>
//     </div>
//   )
// }

