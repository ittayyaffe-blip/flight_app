import streamlit as st

import db

db.init_db()

st.title("Flight Topics")

tab_flights, tab_topics = st.tabs(["Flights", "Topics"])

with tab_flights:
    with st.form("add_flight", clear_on_submit=True):
        flight_number = st.text_input("Flight number")
        flight_date = st.date_input("Flight date")
        route = st.text_input("Route")
        submitted = st.form_submit_button("Add flight")
        if submitted:
            if flight_number and route:
                db.insert_flight(flight_number, str(flight_date), route)
                st.success(f"Added flight {flight_number}")
            else:
                st.warning("Flight number and route are required")

    st.dataframe(db.get_flights())

with tab_topics:
    flights = db.get_flights()
    if not flights:
        st.info("Add a flight first.")
    else:
        options = {
            f"{f['flight_number']} — {f['flight_date']}": f["id"] for f in flights
        }
        selected_label = st.selectbox("Flight", options.keys())
        selected_id = options[selected_label]

        with st.form("add_topic", clear_on_submit=True):
            topic_text = st.text_input("Topic")
            submitted = st.form_submit_button("Add topic")
            if submitted:
                if topic_text:
                    db.insert_topic(selected_id, topic_text)
                    st.success("Added topic")
                else:
                    st.warning("Topic text is required")

        st.dataframe(db.get_topics(selected_id))
