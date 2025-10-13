"use client";

import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Card, CardHeader, CardContent, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { useEffect, useState } from "react";
import Image from "next/image";

const Profilepage = () => {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const [isEditable, setIsEditable] = useState(false);
  const [name, setName] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/signin");
    if (session?.user) {
      setName(session.user.name || "");
      setPreview(session.user.image || "/icons/profile.png");
    }
  }, [status, session, router]);

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-200">
        <Card className="w-[400px] shadow-xl border border-slate-200 p-6">
          <Skeleton className="h-6 w-3/4 mb-4" />
          <Skeleton className="h-6 w-2/3 mb-4" />
          <Skeleton className="h-10 w-1/2" />
        </Card>
      </div>
    );
  }

  if (!session) return null;

  const user = session.user;

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setImage(e.target.files[0]);
      setPreview(URL.createObjectURL(e.target.files[0]));
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      if (image) formData.append("image", image);

      const res = await fetch("/api/user", {
        method: "PUT",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to update profile");

      // Manually update the session data
      await update({ ...session, user: { ...user, name, image: preview } });

      setIsEditable(false);
    } catch (err) {
      console.error(err);
      alert("Error updating profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-slate-50 to-slate-200">
      <Card className="w-[400px] shadow-xl border border-slate-200">
        <CardHeader className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            {preview && (
              <Image
                src={preview}
                width={50}
                height={50}
                alt="profile"
                className="rounded-full"
              />
            )}
            {isEditable && (
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="text-sm"
              />
            )}
          </div>
          {!isEditable && <Button onClick={() => setIsEditable(true)}>Edit</Button>}
        </CardHeader>

        <CardContent className="flex flex-col gap-3 text-slate-700">
          <div>
            <span className="font-medium text-slate-800">Name: </span>
            {isEditable ? (
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            ) : (
              <span>{user?.name || "N/A"}</span>
            )}
          </div>

          <div>
            <span className="font-medium text-slate-800">Email: </span>
            <span>{user?.email}</span>
          </div>

          <div>
            <span className="font-medium text-slate-800">Role: </span>
            <span>{user?.role || "USER"}</span>
          </div>

          {!isEditable ? (
            <Button
              className="mt-5 bg-black hover:bg-gray-800 text-white"
              onClick={() => signOut({ callbackUrl: "/signin" })}
            >
              Sign Out
            </Button>
          ) : (
            <div className="flex gap-2 mt-4">
              <Button
                className="bg-black hover:bg-gray-800 text-white"
                onClick={handleSave}
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </Button>
              <Button
                className="bg-gray-500 hover:bg-gray-600 text-white"
                onClick={() => setIsEditable(false)}
              >
                Cancel
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default Profilepage;
