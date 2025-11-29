const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const api = supertest(app);

const User = require("../models/userModel");
const Workout = require("../models/workoutModel");
const workouts = require("./data/workouts.js");

let token = null;

beforeAll(async () => {
  await User.deleteMany({});

  const result = await api
    .post("/api/user/signup")
    .send({ email: "mattiv@matti.fi", password: "R3g5T7#gh" });

  token = result.body.token;
});

describe("Workout API", () => {
  describe("when the database starts with some workouts", () => {
    let createdWorkoutId = null;

    beforeEach(async () => {
      await Workout.deleteMany({});

      // Insert two workouts
      const res1 = await api
        .post("/api/workouts")
        .set("Authorization", "bearer " + token)
        .send(workouts[0]);

      const res2 = await api
        .post("/api/workouts")
        .set("Authorization", "bearer " + token)
        .send(workouts[1]);

      createdWorkoutId = res1.body._id; // store one ID for single/read/update/delete tests
    });

    // -----------------------------------
    // GET all workouts
    // -----------------------------------
    describe("GET /api/workouts", () => {
      it("should return all workouts as JSON", async () => {
        await api
          .get("/api/workouts")
          .set("Authorization", "bearer " + token)
          .expect(200)
          .expect("Content-Type", /application\/json/);
      });
    });

    // -----------------------------------
    // GET single workout by ID
    // -----------------------------------
    describe("GET /api/workouts/:id", () => {
      it("should return a single workout by ID", async () => {
        const res = await api
          .get(`/api/workouts/${createdWorkoutId}`)
          .set("Authorization", "bearer " + token)
          .expect(200);

        expect(res.body._id).toBe(createdWorkoutId);
        expect(res.body.title).toBe(workouts[0].title);
      });
    });

    // -----------------------------------
    // POST create new workout
    // -----------------------------------
    describe("POST /api/workouts", () => {
      it("should successfully add a new workout", async () => {
        const newWorkout = {
          title: "testworkout",
          reps: 10,
          load: 100,
        };

        const res = await api
          .post("/api/workouts")
          .set("Authorization", "bearer " + token)
          .send(newWorkout)
          .expect(201);

        expect(res.body.title).toBe("testworkout");
      });
    });

    // -----------------------------------
    // PUT update workout
    // -----------------------------------
    describe("PUT /api/workouts/:id", () => {
      it("should update an existing workout", async () => {
        const updatedFields = {
          title: "Updated Workout",
          reps: 50,
        };

        const res = await api
          .patch(`/api/workouts/${createdWorkoutId}`)   // PATCH instead of PUT
          .set("Authorization", "bearer " + token)
          .send(updatedFields)
          .expect(200);


        expect(res.body).toHaveProperty("_id");
        expect(res.body.reps).toBe(50);
      });
    });

    // -----------------------------------
    // DELETE a workout
    // -----------------------------------
    describe("DELETE /api/workouts/:id", () => {
      it("should delete the workout successfully", async () => {
        await api
          .delete(`/api/workouts/${createdWorkoutId}`)
          .set("Authorization", "bearer " + token)
          .expect(200);   // your API returns 200, not 204


        // Verify it is gone
        await api
          .get(`/api/workouts/${createdWorkoutId}`)
          .set("Authorization", "bearer " + token)
          .expect(404);
      });
    });
  });
});

afterAll(async () => {
  await mongoose.connection.close();
});
