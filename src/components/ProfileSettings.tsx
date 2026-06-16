"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { updateProfile, deleteAccount } from "@/actions/user";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

type Props = {
  user: { id: string; name: string; email: string };
};

const ProfileSettings = ({ user }: Props) => {
  const [saving, setSaving] = useState(false);

  const handleSave = async (formData: FormData) => {
    setSaving(true);
    const res: any = await updateProfile(formData);
    setSaving(false);
    if (res?.error) toast({ title: res.error });
    else toast({ title: "Profile updated" });
  };

  const handleDelete = async () => {
    await deleteAccount();
  };

  return (
    <div className="space-y-8">
      <section className="rounded-lg border p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-lg">Profile</h2>
          <p className="text-sm text-muted-foreground">Update your name and email address.</p>
        </div>
        <form action={handleSave} className="space-y-4">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="name">Name</Label>
            <Input id="name" name="name" defaultValue={user.name} required />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" name="email" type="email" defaultValue={user.email} required />
          </div>
          <Button type="submit" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </Button>
        </form>
      </section>

      <section className="rounded-lg border border-destructive/50 p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-lg text-destructive">Danger Zone</h2>
          <p className="text-sm text-muted-foreground">
            Deleting your account is permanent. All your owned inventories and items will be removed.
          </p>
        </div>
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive">Delete Account</Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
              <AlertDialogDescription>
                This will permanently delete your account, all inventories you own, and all items inside them. This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={handleDelete}
                className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              >
                Yes, delete my account
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </section>
    </div>
  );
};

export default ProfileSettings;
