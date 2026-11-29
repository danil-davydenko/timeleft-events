# Event discovery

Browsing, filtering and sharing the social dining **Events** a user can join in a city.

## Language

**Event**:
A single meal or activity (dinner, drink, run) held in a **Zone** at an **Event time**, with a fixed number of seats.
_Avoid_: Meetup, session

**Zone**:
A neighbourhood within a **City** where **Events** take place. Zone names are only unique within their **City**.
_Avoid_: Area, district, location

**City**:
A city with one or more **Zones**, belonging to one country.

**Event time**:
The wall-clock date and time at the **Event**'s **City**, as a local guest would read it. It is not a UTC instant, whatever the API's format suggests.
_Avoid_: UTC time, timestamp

**Status**:
Where an **Event** stands: **Upcoming** or **Past**, judged by its **Event time** against the current time in its **City**, or **Cancelled**, which overrides both. There is no "live" status.
_Avoid_: State, live

**Cancelled**:
An **Event** that will not take place. It stays visible but cannot be booked.

**Fill rate**:
The share of an **Event**'s seats that are booked. An **Event** whose seats are all booked is **Full**.
_Avoid_: Popularity, occupancy

**Shared link**:
A link to one **Event** that opens it directly in the app.
_Avoid_: Deep link, invite
