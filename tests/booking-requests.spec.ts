import { test, expect } from "@playwright/test";


const baseURL = "https://restful-booker.herokuapp.com";

const authData = { username: "admin", password: "password123" };

const baseBookingData = {
  firstname: "Jim",
  lastname: "Brown",
  totalprice: 111,
  depositpaid: true,
  bookingdates: { checkin: "2018-01-01", checkout: "2019-01-01" },
  additionalneeds: "Breakfast",
};

let authToken: string;
let bookingId: number;


test.describe("Restful Booker API Tests", () => {
  test.describe.configure({ mode: 'serial' });

  test.beforeAll(async ({ request }) => {
    console.log("Running beforeAll: Authenticating...");
    const response = await request.post(`${baseURL}/auth`, {
      data: authData,
      headers: { "Content-Type": "application/json" },
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const data = await response.json();
    expect(data).toHaveProperty("token");
    authToken = data.token;
    expect(authToken).toBeTruthy();
  });


  test("POST /booking creates a new booking and sets bookingId", async ({ request }) => {
    const response = await request.post(`${baseURL}/booking`, {
      data: baseBookingData,
      headers: { "Content-Type": "application/json" },
    });

    expect(response.status()).toBe(200);
    expect(response.ok()).toBeTruthy();

    const data = await response.json();

    bookingId = data.bookingid;

    expect(typeof bookingId).toBe("number");

    const booking = data.booking;

    expect(booking).toHaveProperty("firstname", baseBookingData.firstname);
    expect(booking).toHaveProperty("lastname", baseBookingData.lastname);
    expect(booking).toHaveProperty("totalprice", baseBookingData.totalprice);
    expect(booking).toHaveProperty("depositpaid", baseBookingData.depositpaid);
    expect(booking).toHaveProperty("additionalneeds", baseBookingData.additionalneeds);
    expect(booking.bookingdates).toEqual(baseBookingData.bookingdates);
  });

  test('GET/Booking - GetBookingIds', async ({ request }) => {
    const response = await request.get(`${baseURL}/booking`);
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const data = await response.json();
    for (let obj of data) {
      expect(obj).toHaveProperty('bookingid');
    }
    bookingId = data[0]['bookingid'];

  })


  test('GET/Booking - GetBooking', async ({ request }) => {
    const response = await request.get(`${baseURL}/booking/${bookingId}`);
    expect(response.ok()).toBeTruthy();
    expect(response.status()).toBe(200);

    const data = await response.json();

    expect(data).toHaveProperty('firstname');
    expect(data).toHaveProperty('lastname');
    expect(data).toHaveProperty('totalprice');
    expect(data).toHaveProperty('depositpaid');
    expect(data).toHaveProperty('bookingdates');

    const booking_dates = data['bookingdates'];
    expect(booking_dates).toHaveProperty('checkin');
    expect(booking_dates).toHaveProperty('checkout');

  })

  test("PUT /booking updates the created booking", async ({ request }) => {
    const updatedData = {
      firstname: "John",
      lastname: "Doe",
      totalprice: 222,
      depositpaid: false,
      bookingdates: { checkin: "2020-01-01", checkout: "2021-01-01" },
      additionalneeds: "Dinner",
    };

    const updateResponse = await request.put(`${baseURL}/booking/${bookingId}`, {
      data: updatedData,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Cookie": `token=${authToken}`,
      },
    });

    expect(updateResponse.status()).toBe(200);
    expect(updateResponse.ok()).toBeTruthy();

    const updateJson = await updateResponse.json();


    expect(updateJson).toHaveProperty("firstname", updatedData.firstname);
    expect(updateJson).toHaveProperty("lastname", updatedData.lastname);
    expect(updateJson).toHaveProperty("totalprice", updatedData.totalprice);
    expect(updateJson).toHaveProperty("depositpaid", updatedData.depositpaid);
    expect(updateJson).toHaveProperty("additionalneeds", updatedData.additionalneeds);
    expect(updateJson.bookingdates).toEqual(updatedData.bookingdates);


  });


  test("PATCH /booking partially updates the booking", async ({ request }) => {
    const patchData = {
      firstname: "Michael",
      lastname: "QA",
    };


    const patchResponse = await request.patch(`${baseURL}/booking/${bookingId}`, {
      data: patchData,
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Cookie": `token=${authToken}`,
      },
    });

    expect(patchResponse.status()).toBe(200);
    expect(patchResponse.ok()).toBeTruthy();

    const resData = await patchResponse.json();

    expect(resData).toHaveProperty("firstname", patchData.firstname);
    expect(resData).toHaveProperty("lastname", patchData.lastname);


  });


  test("DELETE /booking deletes the created booking", async ({ request }) => {
    const deleteResponse = await request.delete(`${baseURL}/booking/${bookingId}`, {
      headers: {
        "Cookie": `token=${authToken}`,
      },
    });

    expect(deleteResponse.status()).toBe(201);
    expect(deleteResponse.ok()).toBeTruthy();
    expect(await deleteResponse.text()).toBe('Created');

    const getResponse = await request.get(`${baseURL}/booking/${bookingId}`);
    expect(getResponse.status()).toBe(404);
    expect(await getResponse.text()).toContain('Not Found');

  });

  test("Ping-pong health check @ping", async ({ request }) => {
    const response = await request.get(`${baseURL}/ping`);
    expect(response.status()).toBe(201);
    expect(response.ok()).toBeTruthy();
    expect(await response.text()).toBe('Created');
  });
});
