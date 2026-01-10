// "use client";

// import { useEffect, useState } from "react";
// import { Check } from "lucide-react";
// import {useTemplateStore} from "@/store/userStore";
// import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
// import { Button } from "@/components/ui/button";

// export default function TemplateGrid() {
//   const {
//     templates,
//     selectedTemplateId,
//     isLoading,
//     error,
//     fetchTemplates,
//     setSelectedTemplate,
//   } = useTemplateStore();
//   const [previewUrl, setPreviewUrl] = useState<string | null>(null);

//   useEffect(() => {
//     fetchTemplates();
//   }, [fetchTemplates]);

//   const handlePreview = (templateUrl: string) => {
//     setPreviewUrl(templateUrl);
//   };

//   if (isLoading) return <div>Loading...</div>;
//   if (error) return <div>Error: {error}</div>;

//   return (
//     <div className="container mx-auto px-4 py-8">
//       <div className="flex justify-between items-center mb-8">
//         <div className="flex flex-col gap-4">
//           <h1 className="font-semibold text-2xl">
//             Choose and Customize Template
//           </h1>
//           <p className="text-sm text-gray-600">
//             Choose a template for your reseller platform. Click on a template to
//             preview and select the one that fits your brand
//           </p>
//         </div>
//       </div>

//       <h2 className="mb-6 text-sm text-gray-500">
//         Choose your preferred template
//       </h2>
//       <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
//         {templates.map((template) => (
//           <div key={template.id} className="flex flex-col">
//             <button
//               type="button"
//               onClick={() => setSelectedTemplate(template.id)}
//               className={`
//                 relative
//                 p-2
//                 rounded-lg
//                 transition-all
//                 duration-200
//                 transform
//                 hover:scale-105
//                 hover:shadow-xl
//                 focus:outline-none
//                 ${
//                   selectedTemplateId === template.id
//                     ? "ring-4 ring-purple-500 ring-opacity-50"
//                     : "hover:ring-2 hover:ring-purple-300"
//                 }
//               `}
//             >
//               <div className="relative aspect-video w-full overflow-hidden rounded-lg">
//                 <img
//                   src={template?.cover_url ?? "/placeholder.svg"}
//                   alt={`Template ${template.templateId}`}
//                   className="transition-transform duration-200"
//                 />
//               </div>
//               {selectedTemplateId === template.id && (
//                 <div className="absolute top-4 right-4 bg-blue-500 rounded-full p-1">
//                   <Check className="w-4 h-4 text-white" />
//                 </div>
//               )}
//             </button>
//             <Dialog>
//               <DialogTrigger asChild>
//                 <Button
//                   onClick={() => handlePreview(template.template_url)}
//                   className="mt-2 w-full"
//                   variant="outline"
//                 >
//                   Preview
//                 </Button>
//               </DialogTrigger>
//               <DialogContent className="max-w-[90vw] w-[90vw] max-h-[90vh] h-[90vh]">
//                 <iframe
//                   src={previewUrl || ""}
//                   className="w-full h-full border-0"
//                   title="Template Preview"
//                 />
//               </DialogContent>
//             </Dialog>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }
