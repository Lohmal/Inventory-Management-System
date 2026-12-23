import FormInput from "./FormInput";

const NewPasswordFields = () => (
  <>
    <FormInput
      label="Yeni şifre (en az 8 karakter)"
      name="password"
      type="password"
      autoComplete="new-password"
      minLength={8}
      required
    />
    <FormInput
      label="Yeni şifre, tekrar"
      name="confirm"
      type="password"
      autoComplete="new-password"
      minLength={8}
      required
    />
  </>
);

export default NewPasswordFields;
