"use client";

import { Button } from "@/components/ui/button";
import { updateProfile, deleteAccount } from "@/actions/user";
import { changePassword } from "@/actions/password";
import { toast } from "@/hooks/use-toast";
import ConfirmDelete from "./ConfirmDelete";
import FormInput from "./FormInput";
import NewPasswordFields from "./NewPasswordFields";
import SubmitButton from "./SubmitButton";

type Props = {
  user: { name: string; email: string };
};

const ProfileSettings = ({ user }: Props) => {
  const handleSave = async (formData: FormData) => {
    const res = await updateProfile(formData);
    if ("error" in res) toast({ variant: "destructive", title: res.error });
    else toast({ title: "Profil güncellendi" });
  };

  const handlePassword = async (formData: FormData) => {
    const res = await changePassword(formData);
    if ("error" in res) toast({ variant: "destructive", title: res.error });
    else toast({ title: "Şifreniz değişti" });
  };

  return (
    <div className="space-y-8">
      <section className="rounded-lg border bg-card p-6">
        <h2 className="text-lg font-semibold">Profil</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Adınız, eklediğiniz ürünlerin yanında ekip arkadaşlarınıza görünür.
        </p>
        <form action={handleSave} className="mt-6 flex flex-col items-stretch gap-5">
          <FormInput label="Ad soyad" name="name" defaultValue={user.name} autoComplete="name" required />
          <FormInput
            label="E-posta"
            name="email"
            type="email"
            defaultValue={user.email}
            autoComplete="email"
            required
          />
          <div>
            <SubmitButton>Değişiklikleri kaydet</SubmitButton>
          </div>
        </form>
      </section>

      <section className="rounded-lg border bg-card p-6">
        <h2 className="text-lg font-semibold">Şifre</h2>
        <form action={handlePassword} className="mt-6 flex flex-col gap-5">
          <FormInput
            label="Mevcut şifre"
            name="current"
            type="password"
            autoComplete="current-password"
            required
          />
          <NewPasswordFields />
          <div>
            <SubmitButton>Şifreyi değiştir</SubmitButton>
          </div>
        </form>
      </section>

      <section className="rounded-lg border border-destructive/40 bg-card p-6">
        <h2 className="text-lg font-semibold">Hesabı sil</h2>
        <p className="mb-6 mt-1 text-sm text-muted-foreground">
          Sahibi olduğunuz envanterler ve içindeki ürünler de silinir. Başkalarının envanterlerine
          eklediğiniz ürünler kalır ve o envanterin sahibine geçer.
        </p>
        <ConfirmDelete
          trigger={<Button variant="destructive">Hesabımı sil</Button>}
          title="Hesabınız silinsin mi?"
          description="Hesabınız, envanterleriniz ve içindeki tüm ürünler kalıcı olarak silinir. Bu işlem geri alınamaz."
          confirmLabel="Hesabımı sil"
          onConfirm={deleteAccount}
        />
      </section>
    </div>
  );
};

export default ProfileSettings;
