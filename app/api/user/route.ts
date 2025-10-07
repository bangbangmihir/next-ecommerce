import { NextResponse } from "next/server";
import { PrismaClient } from '../../../generated/prisma';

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

        return NextResponse.json({ data:user, message: 'User created successfully' },{status:201});

    } catch (error) {
        return NextResponse.json({ message: "Body can't be empty" }, { status: 400 });
    }


}