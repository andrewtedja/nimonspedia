import bcrypt from "bcryptjs";

const plaintext = "Password123@";

const run = async () => {
	const saltRounds = 10;
	const hash = await bcrypt.hash(plaintext, saltRounds);
	console.log("PLAINTEXT :", plaintext);
	console.log("HASH      :", hash);
};

run();
