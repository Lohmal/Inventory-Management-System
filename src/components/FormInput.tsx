import React from "react";
import { Label } from "./ui/label";
import { Input } from "./ui/input";

type Props = React.ComponentProps<typeof Input> & { label: string; name: string };

const FormInput = ({ label, name, ...props }: Props) => (
  <div className="flex flex-col gap-2">
    <Label htmlFor={name}>{label}</Label>
    <Input id={name} name={name} {...props} />
  </div>
);

export default FormInput;
