"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface AdminActionsComponentProps {
  userId?: string
  currentStatus?: "active" | "inactive"
  onStatusChange?: (status: "active" | "inactive") => void
  onPasswordReset?: () => void
  onAccountDelete?: () => void
}

export default function AdminActions({
  userId,
  currentStatus = "active",
  onStatusChange,
  onPasswordReset,
  onAccountDelete,
}: AdminActionsComponentProps) {
  const [userStatus, setUserStatus] = useState<"active" | "inactive">(currentStatus)
  const [deleteConfirmation, setDeleteConfirmation] = useState("")
  const [resetConfirmation, setResetConfirmation] = useState("")
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false)

  const handleStatusChange = (value: "active" | "inactive") => {
    setUserStatus(value)
    if (onStatusChange) {
      onStatusChange(value)
    }
  }

  const handleDeleteAccount = () => {
    if (deleteConfirmation.toUpperCase() === "DELETE") {
      if (onAccountDelete) {
        onAccountDelete()
      } else {
        console.log("Deleting account for user:", userId)
      }
      setIsDeleteDialogOpen(false)
      setDeleteConfirmation("")
    }
  }

  const handleResetPassword = () => {
    if (resetConfirmation.toUpperCase() === "RESET") {
      if (onPasswordReset) {
        onPasswordReset()
      } else {
        console.log("Resetting password for user:", userId)
      }
      setIsResetDialogOpen(false)
      setResetConfirmation("")
    }
  }

  const isDeleteConfirmationValid = deleteConfirmation.toUpperCase() === "DELETE"
  const isResetConfirmationValid = resetConfirmation.toUpperCase() === "RESET"

  return (
    <div className="p-6 space-y-8 bg-purple-50 min-h-[400px]">
      {/* Change Status Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Change Status</h3>
        <RadioGroup value={userStatus} onValueChange={handleStatusChange}>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="active" id="active" />
            <Label htmlFor="active" className="text-sm font-medium cursor-pointer">
              Active
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <RadioGroupItem value="inactive" id="inactive" />
            <Label htmlFor="inactive" className="text-sm font-medium cursor-pointer">
              Inactive
            </Label>
          </div>
        </RadioGroup>
      </div>

      {/* Password Reset Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Password Reset</h3>
        <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-purple-600 hover:bg-purple-700 text-white">Reset password</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">User password reset</DialogTitle>
              <DialogDescription className="text-sm text-gray-600 mt-2">
                Resetting users password will automatically deny them access to their portal. This will require them set
                a new password or assigned by admin.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">To confirm, type "RESET"</p>
                <Input
                  value={resetConfirmation}
                  onChange={(e) => setResetConfirmation(e.target.value)}
                  placeholder="Type RESET to confirm"
                  className="w-full"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleResetPassword}
                  disabled={!isResetConfirmationValid}
                  className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-300 text-white"
                >
                  Reset password
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Account Removal Section */}
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Account Removal</h3>
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-red-700 hover:bg-red-800 text-white">Delete account</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="text-xl font-semibold">Deleting account</DialogTitle>
              <DialogDescription className="text-sm text-gray-600 mt-2">
                Deleting user account will remove all of their information from our database. This cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div>
                <p className="text-sm text-gray-600 mb-2">To confirm, type "DELETE"</p>
                <Input
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder="Type DELETE to confirm"
                  className="w-full"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  onClick={handleDeleteAccount}
                  disabled={!isDeleteConfirmationValid}
                  className="bg-red-700 hover:bg-red-800 disabled:bg-red-300 text-white"
                >
                  Delete account
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}

