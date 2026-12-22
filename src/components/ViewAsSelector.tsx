import { useId } from "react";
import { useNavigate } from "react-router-dom";
import { styled } from "@stitches/react";
import { useMe } from "@/hooks/queries/useMe";
import { useUsers } from "@/hooks/queries/useUsers";
import { useViewAs } from "@/features/viewAs/useViewAs";

/**
 * Lets an administrator look at any user's wrapped (#114). Shown only when Jellyfin
 * confirms the signed-in account is an administrator and has listed the users.
 */
export function ViewAsSelector({ onChange }: { onChange?: () => void }) {
  const navigate = useNavigate();
  const { data: me } = useMe();
  const { data: users } = useUsers();
  const { state, view, back } = useViewAs();
  const id = useId();
  if (!me?.isAdmin || !users?.length) return null;

  const value = state.kind === "other" ? state.user.id : me.id;
  const choose = (userId: string) => {
    const user = users.find((candidate) => candidate.id === userId);
    if (!user || user.id === me.id) back();
    else view(user);
    onChange?.();
    // Their story starts from the top, once their data is in.
    void navigate("/loading");
  };

  return (
    <Field>
      <Label htmlFor={id}>Viewing as</Label>
      <Select
        id={id}
        data-testid="view-as"
        value={value}
        onChange={(event) => choose(event.target.value)}
      >
        {users.map((user) => (
          <option key={user.id} value={user.id}>
            {user.id === me.id ? `${user.name} (you)` : user.name}
          </option>
        ))}
      </Select>
    </Field>
  );
}

const Field = styled("div", {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
});

const Label = styled("label", {
  color: "rgba(255, 255, 255, 0.7)",
  fontSize: "0.8rem",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
});

const Select = styled("select", {
  width: "100%",
  padding: "10px 12px",
  borderRadius: "8px",
  border: "1px solid rgba(255, 255, 255, 0.3)",
  backgroundColor: "rgba(255, 255, 255, 0.1)",
  color: "white",
  fontSize: "1rem",
  cursor: "pointer",
  "& option": { color: "black" },
});
