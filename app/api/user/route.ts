import { NextResponse } from "next/server";
import { PrismaClient } from '../../../generated/prisma';
import { getServerSession } from "next-auth";
import { authOptions } from "../auth/[...nextauth]/route";
import fs from "fs";
import path from "path";

const prisma = new PrismaClient()


export async function GET(request: Request) {
    try {
        const users = await prisma.user.findMany();
        return NextResponse.json({ data: users, message: 'Users fetched successfully' }, { status: 200 });
    } catch (error) {
        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });
    }
}



export async function POST(request: Request) {

    try {
        const data = await request.json();
        const user = await prisma.user.create({
            data: {
                name: data.name,
                email: data.email
            }
        })

        return NextResponse.json({ data: user, message: 'User created successfully' }, { status: 201 });

    } catch (error) {
        return NextResponse.json({ message: "Body can't be empty" }, { status: 400 });
    }

}


export async function PUT(request: Request) {


    console.log("running 1111");


    try {
        const session = await getServerSession(authOptions);
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        console.log("running 22222");

        const formData = await request.formData();
        const name = formData.get("name") as string;
        const file = formData.get("image") as File | null;

        let imageUrl: string | undefined;

        console.log("running 3333");


        if (file) {

            const bytes = await file.arrayBuffer();
            const buffer = Buffer.from(bytes);

            const uploadsDir = path.join(process.cwd(), "public", "uploads");
            if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir, { recursive: true });

            const filePath = path.join(uploadsDir, file.name);
            fs.writeFileSync(filePath, buffer);
            imageUrl = `/uploads/${file.name}`;

            console.log("running 3333");
        }

        console.log("session", session.user.email);

        console.log("name", name);
        console.log("image",imageUrl)



        const updatedUser = await prisma.user.update({
            where: { email: session.user.email },
            data: {
                name: name || undefined,
                image: imageUrl || undefined,
            },
        });

        console.log("upadated user", updatedUser)

        return NextResponse.json(updatedUser, { status: 201 });

    } catch (error) {

        console.log(error);

        return NextResponse.json({ message: "Something went wrong" }, { status: 500 });

    }

}