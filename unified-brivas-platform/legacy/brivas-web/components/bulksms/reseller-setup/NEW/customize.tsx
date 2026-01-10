"use client";

import { useFormStore } from "@/store/resellerStore";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import type React from "react"; // Added import for React
import toast from "react-hot-toast";

export function Customize() {
  const { websiteDetails, setWebsiteDetails, setCurrentStep } = useFormStore();

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setWebsiteDetails({ [name]: value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Successfully submitted");
    setCurrentStep(4);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <Label htmlFor="resellerName">Reseller Name</Label>
        <Input
          id="resellerName"
          name="resellerName"
          value={websiteDetails.resellerName}
          onChange={handleChange}
          required
        />
      </div>
      <div className="flex justify-between gap-5">
        <div className="w-full">
          <Label htmlFor="primaryColor">Primary Color</Label>
          <Input
            id="primaryColor"
            name="primaryColor"
            type="color"
            value={websiteDetails.primaryColor}
            onChange={handleChange}
            required
          />
        </div>
        <div className="w-full">
          <Label htmlFor="secondaryColor">Secondary Color</Label>
          <Input
            id="secondaryColor"
            name="secondaryColor"
            type="color"
            value={websiteDetails.secondaryColor}
            onChange={handleChange}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="title">Site Title</Label>
        <Input
          id="title"
          name="title"
          value={websiteDetails.title}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="supportMail">Support Email</Label>
        <Input
          id="supportMail"
          name="supportMail"
          type="email"
          value={websiteDetails.supportMail}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="supportPhoneNumber">Support Phone Number</Label>
        <Input
          id="supportPhoneNumber"
          name="supportPhoneNumber"
          value={websiteDetails.supportPhoneNumber}
          onChange={handleChange}
        />
      </div>
      <div className="flex justify-between gap-5">
        <div className="w-full">
          <Label htmlFor="promotionalSmsRate">Promotional SMS rate</Label>
          <Input
            id="promotionalSmsRate"
            name="promotionalSmsRate"
            type="amount"
            value={websiteDetails.promotionalSmsRate}
            onChange={handleChange}
            required
          />
          <p className="text-foreground text-xs mt-1.5">
            charge (amount / sms)
          </p>
        </div>
        <div className="w-full">
          <Label htmlFor="transactionalSmsRate">Transactional SMS rate</Label>
          <Input
            id="transactionalSmsRate"
            name="transactionalSmsRate"
            type="amount"
            value={websiteDetails.transactionalSmsRate}
            onChange={handleChange}
            required 
          />
          <p className="text-foreground text-xs mt-1.5">
            charge (amount / sms)
          </p>
        </div>
      </div>
      <div>
        <Label htmlFor="physicalAddress">Physical Address</Label>
        <Textarea
          id="physicalAddress"
          name="physicalAddress"
          value={websiteDetails.physicalAddress}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="introText">Intro Text</Label>
        <Textarea
          id="introText"
          name="introText"
          value={websiteDetails.introText}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="aboutUs">About Us</Label>
        <Textarea
          id="aboutUs"
          name="aboutUs"
          value={websiteDetails.aboutUs}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="instagramLink">Instagram Media Links</Label>
        <Input
          id="instagramLink"
          name="instagramLink"
          value={websiteDetails.instagramLink}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="facebookLink">Facebook Media Links</Label>
        <Input
          id="facebookLink"
          name="facebookLink"
          value={websiteDetails.facebookLink}
          onChange={handleChange}
        />
      </div>
      <div>
        <Label htmlFor="twitterLink">Twitter Media Links</Label>
        <Input
          id="twitterLink"
          name="twitterLink"
          value={websiteDetails.twitterLink}
          onChange={handleChange}
        />
      </div>
      {/* <div>
        <Label htmlFor="newletterSignup">Newsletter Signup</Label>
        <Input
          id="newletterSignup"
          name="newletterSignup"
          type="number"
          min="0"
          max="1"
          value={websiteDetails.newletterSignup}
          onChange={handleChange}
        />
      </div> */}
      <div className="flex justify-between mt-8">
        <Button onClick={() => setCurrentStep(2)} variant="outline">
          Back
        </Button>
        <Button type="submit">Next</Button>
      </div>
    </form>
  );
}
