import express from "express";
import { prisma } from "./db";

const app = express();

app.use(express.json());

app.get("/exercises", async (req, res) => {
	const allExercisesDb = await prisma.exercise.findMany();
	res.json(allExercisesDb);
});

app.get("/workouts", async (req, res) => {
	const allWorkouts = await prisma.workout.findMany({
		orderBy: {
			date: "desc",
		},
	});

	const allWorkoutsResponse = allWorkouts.map((workout) => {
		return {
			...workout,
			date: workout.date.toISOString().split("T")[0],
		};
	});

	res.json(allWorkoutsResponse);
});

app.post("/workouts", async (req, res) => {
	const newWorkout = await prisma.workout.create({
		data: {
			date: new Date(),
		},
	});
	const workoutResponse = {
		...newWorkout,
		date: newWorkout.date.toISOString().split("T")[0],
	};
	res.status(201).json(workoutResponse);
});

app.get("/workouts/:id", async (req, res) => {
	const idFromUrl = req.params.id;
	const idConverted = Number(idFromUrl);

	const workoutById = await prisma.workout.findUnique({
		where: {
			id: idConverted,
		},
		include: {
			sets: {
				include: {
					exercise: true,
				},
				orderBy: {
					id: "asc",
				},
			},
		},
	});

	if (!workoutById) {
		return res.status(404).json({ error: "Workout not found" });
	}

	const usersSets = workoutById.sets.map((workingSet) => {
		return {
			id: workingSet.id,
			exerciseId: workingSet.exerciseId,
			exerciseName: workingSet.exercise.name,
			reps: workingSet.reps,
			weight: workingSet.weight,
		};
	});

	const workoutWithSets = {
		...workoutById,
		sets: usersSets,
		date: workoutById.date.toISOString().split("T")[0],
	};

	return res.json(workoutWithSets);
});

app.patch("/workouts/:id", async (req, res) => {
	const idFromUrl = req.params.id;
	const idConverted = Number(idFromUrl);

	const workoutById = await prisma.workout.findUnique({
		where: {
			id: idConverted,
		},
	});

	if (!workoutById) {
		return res.status(404).json({ error: "Workout not found" });
	}

	const finishedWorkout = await prisma.workout.update({
		where: {
			id: idConverted,
		},
		data: {
			finished: true,
		},
	});

	const finishedWorkoutResponse = {
		...finishedWorkout,
		date: finishedWorkout.date.toISOString().split("T")[0],
	};
	res.status(200).json(finishedWorkoutResponse);
});

app.post("/sets", async (req, res) => {
	const { workoutId, exerciseId, reps, weight } = req.body;

	const workoutById = await prisma.workout.findUnique({
		where: {
			id: workoutId,
		},
	});

	if (!workoutById) {
		return res.status(404).json({ error: "Workout not found" });
	}

	const exerciseById = await prisma.exercise.findUnique({
		where: {
			id: exerciseId,
		},
	});

	if (!exerciseById) {
		return res.status(404).json({ error: "Exercise not found" });
	}

	const newSet = await prisma.workoutSet.create({
		data: {
			exerciseId: exerciseId,
			reps: reps,
			weight: weight,
			workoutId: workoutId,
		},
	});

	res.status(201).json(newSet);
});

app.patch("/sets/:id", async (req, res) => {
	const idFromUrl = req.params.id;
	const idConverted = Number(idFromUrl);

	const workoutSet = await prisma.workoutSet.findUnique({
		where: {
			id: idConverted,
		},
	});

	if (!workoutSet) {
		return res.status(404).json({ error: "Set not found" });
	}

	const { reps, weight } = req.body;

	const updatedSet = await prisma.workoutSet.update({
		where: {
			id: idConverted,
		},
		data: {
			reps: reps,
			weight: weight,
		},
	});

	res.status(200).json(updatedSet);
});

app.listen(3000, () => {
	console.log("Server is running");
});
