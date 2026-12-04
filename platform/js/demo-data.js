/** 演示用预设提交。退出登录后恢复为这三份，不从服务器读取。 */
export const PRESET_SUBMISSIONS = [
  {
    "id": "demo-chen-single",
    "name": "陈思远",
    "student": "student",
    "experiment": "单容水槽 PID 控制",
    "kind": "single",
    "submittedAt": "2026-12-01T09:18:00.000Z",
    "script": "/**\n * error  偏差，目标液位 − 测量液位，单位 m\n * dt     控制周期，单位 s\n * kp     比例系数\n * ki     积分系数\n * kd     微分系数\n * uMin   进水流量下限，单位 m³/s\n * uMax   进水流量上限，单位 m³/s\n * state  上一拍的 state.integral、state.prevError\n */\nfunction discretePid({ error, dt, kp, ki, kd, uMin, uMax, state }) {\n  const e = error;\n  const integral = state.integral || 0;\n  let derivative = 0;\n  if (state.prevError !== undefined && dt > 0) {\n    derivative = kd * (e - state.prevError) / dt;\n  }\n\n  let u = kp * e + integral + derivative;\n  if (u > uMax) u = uMax;\n  if (u < uMin) u = uMin;\n\n  const hold = (u === uMax && e > 0) || (u === uMin && e < 0);\n  if (!hold) state.integral = integral + ki * e * dt;\n  state.prevError = e;\n  return u;\n}\n",
    "config": {
      "N": 1,
      "A": 1,
      "R": 2,
      "R1": 2,
      "R2": 2,
      "H0": 0.2,
      "sp": 0.8,
      "kp": 0.8,
      "ki": 0.12,
      "kd": 0.05,
      "qi": 0.1
    },
    "speed": 1,
    "time": 40,
    "pv": 0.794,
    "sp": 0.8,
    "error": 0.006,
    "qi": 0.398,
    "mode": "auto",
    "samples": [
      {
        "t": 0,
        "levels": [
          0.2
        ],
        "sp": 0.8,
        "qi": 0.1,
        "mode": "auto"
      },
      {
        "t": 0.52,
        "levels": [
          0.3463
        ],
        "sp": 0.8,
        "qi": 0.387,
        "mode": "auto"
      },
      {
        "t": 1.04,
        "levels": [
          0.4331
        ],
        "sp": 0.8,
        "qi": 0.3462,
        "mode": "auto"
      },
      {
        "t": 1.56,
        "levels": [
          0.4869
        ],
        "sp": 0.8,
        "qi": 0.3261,
        "mode": "auto"
      },
      {
        "t": 2.08,
        "levels": [
          0.5223
        ],
        "sp": 0.8,
        "qi": 0.3173,
        "mode": "auto"
      },
      {
        "t": 2.6,
        "levels": [
          0.5471
        ],
        "sp": 0.8,
        "qi": 0.3145,
        "mode": "auto"
      },
      {
        "t": 3.12,
        "levels": [
          0.5659
        ],
        "sp": 0.8,
        "qi": 0.315,
        "mode": "auto"
      },
      {
        "t": 3.64,
        "levels": [
          0.5811
        ],
        "sp": 0.8,
        "qi": 0.3172,
        "mode": "auto"
      },
      {
        "t": 4.16,
        "levels": [
          0.594
        ],
        "sp": 0.8,
        "qi": 0.3203,
        "mode": "auto"
      },
      {
        "t": 4.68,
        "levels": [
          0.6055
        ],
        "sp": 0.8,
        "qi": 0.3237,
        "mode": "auto"
      },
      {
        "t": 5.2,
        "levels": [
          0.616
        ],
        "sp": 0.8,
        "qi": 0.3272,
        "mode": "auto"
      },
      {
        "t": 5.72,
        "levels": [
          0.6257
        ],
        "sp": 0.8,
        "qi": 0.3307,
        "mode": "auto"
      },
      {
        "t": 6.24,
        "levels": [
          0.6347
        ],
        "sp": 0.8,
        "qi": 0.3342,
        "mode": "auto"
      },
      {
        "t": 6.76,
        "levels": [
          0.6432
        ],
        "sp": 0.8,
        "qi": 0.3375,
        "mode": "auto"
      },
      {
        "t": 7.28,
        "levels": [
          0.6513
        ],
        "sp": 0.8,
        "qi": 0.3406,
        "mode": "auto"
      },
      {
        "t": 7.8,
        "levels": [
          0.6589
        ],
        "sp": 0.8,
        "qi": 0.3436,
        "mode": "auto"
      },
      {
        "t": 8.32,
        "levels": [
          0.6661
        ],
        "sp": 0.8,
        "qi": 0.3465,
        "mode": "auto"
      },
      {
        "t": 8.84,
        "levels": [
          0.6729
        ],
        "sp": 0.8,
        "qi": 0.3492,
        "mode": "auto"
      },
      {
        "t": 9.36,
        "levels": [
          0.6794
        ],
        "sp": 0.8,
        "qi": 0.3518,
        "mode": "auto"
      },
      {
        "t": 9.88,
        "levels": [
          0.6856
        ],
        "sp": 0.8,
        "qi": 0.3543,
        "mode": "auto"
      },
      {
        "t": 10.4,
        "levels": [
          0.6914
        ],
        "sp": 0.8,
        "qi": 0.3566,
        "mode": "auto"
      },
      {
        "t": 10.92,
        "levels": [
          0.6969
        ],
        "sp": 0.8,
        "qi": 0.3588,
        "mode": "auto"
      },
      {
        "t": 11.44,
        "levels": [
          0.7022
        ],
        "sp": 0.8,
        "qi": 0.3609,
        "mode": "auto"
      },
      {
        "t": 11.96,
        "levels": [
          0.7072
        ],
        "sp": 0.8,
        "qi": 0.3629,
        "mode": "auto"
      },
      {
        "t": 12.48,
        "levels": [
          0.7119
        ],
        "sp": 0.8,
        "qi": 0.3648,
        "mode": "auto"
      },
      {
        "t": 13,
        "levels": [
          0.7164
        ],
        "sp": 0.8,
        "qi": 0.3666,
        "mode": "auto"
      },
      {
        "t": 13.52,
        "levels": [
          0.7207
        ],
        "sp": 0.8,
        "qi": 0.3683,
        "mode": "auto"
      },
      {
        "t": 14.04,
        "levels": [
          0.7247
        ],
        "sp": 0.8,
        "qi": 0.3699,
        "mode": "auto"
      },
      {
        "t": 14.56,
        "levels": [
          0.7285
        ],
        "sp": 0.8,
        "qi": 0.3714,
        "mode": "auto"
      },
      {
        "t": 15.08,
        "levels": [
          0.7322
        ],
        "sp": 0.8,
        "qi": 0.3729,
        "mode": "auto"
      },
      {
        "t": 15.6,
        "levels": [
          0.7356
        ],
        "sp": 0.8,
        "qi": 0.3743,
        "mode": "auto"
      },
      {
        "t": 16.12,
        "levels": [
          0.7389
        ],
        "sp": 0.8,
        "qi": 0.3756,
        "mode": "auto"
      },
      {
        "t": 16.64,
        "levels": [
          0.742
        ],
        "sp": 0.8,
        "qi": 0.3768,
        "mode": "auto"
      },
      {
        "t": 17.16,
        "levels": [
          0.745
        ],
        "sp": 0.8,
        "qi": 0.378,
        "mode": "auto"
      },
      {
        "t": 17.68,
        "levels": [
          0.7478
        ],
        "sp": 0.8,
        "qi": 0.3791,
        "mode": "auto"
      },
      {
        "t": 18.2,
        "levels": [
          0.7505
        ],
        "sp": 0.8,
        "qi": 0.3802,
        "mode": "auto"
      },
      {
        "t": 18.72,
        "levels": [
          0.753
        ],
        "sp": 0.8,
        "qi": 0.3812,
        "mode": "auto"
      },
      {
        "t": 19.24,
        "levels": [
          0.7554
        ],
        "sp": 0.8,
        "qi": 0.3822,
        "mode": "auto"
      },
      {
        "t": 19.76,
        "levels": [
          0.7577
        ],
        "sp": 0.8,
        "qi": 0.3831,
        "mode": "auto"
      },
      {
        "t": 20.28,
        "levels": [
          0.7598
        ],
        "sp": 0.8,
        "qi": 0.3839,
        "mode": "auto"
      },
      {
        "t": 20.8,
        "levels": [
          0.7619
        ],
        "sp": 0.8,
        "qi": 0.3848,
        "mode": "auto"
      },
      {
        "t": 21.32,
        "levels": [
          0.7638
        ],
        "sp": 0.8,
        "qi": 0.3855,
        "mode": "auto"
      },
      {
        "t": 21.84,
        "levels": [
          0.7656
        ],
        "sp": 0.8,
        "qi": 0.3863,
        "mode": "auto"
      },
      {
        "t": 22.36,
        "levels": [
          0.7674
        ],
        "sp": 0.8,
        "qi": 0.387,
        "mode": "auto"
      },
      {
        "t": 22.88,
        "levels": [
          0.7691
        ],
        "sp": 0.8,
        "qi": 0.3876,
        "mode": "auto"
      },
      {
        "t": 23.4,
        "levels": [
          0.7706
        ],
        "sp": 0.8,
        "qi": 0.3883,
        "mode": "auto"
      },
      {
        "t": 23.92,
        "levels": [
          0.7721
        ],
        "sp": 0.8,
        "qi": 0.3889,
        "mode": "auto"
      },
      {
        "t": 24.44,
        "levels": [
          0.7736
        ],
        "sp": 0.8,
        "qi": 0.3894,
        "mode": "auto"
      },
      {
        "t": 24.96,
        "levels": [
          0.7749
        ],
        "sp": 0.8,
        "qi": 0.39,
        "mode": "auto"
      },
      {
        "t": 25.48,
        "levels": [
          0.7762
        ],
        "sp": 0.8,
        "qi": 0.3905,
        "mode": "auto"
      },
      {
        "t": 26,
        "levels": [
          0.7774
        ],
        "sp": 0.8,
        "qi": 0.391,
        "mode": "auto"
      },
      {
        "t": 26.52,
        "levels": [
          0.7785
        ],
        "sp": 0.8,
        "qi": 0.3914,
        "mode": "auto"
      },
      {
        "t": 27.04,
        "levels": [
          0.7796
        ],
        "sp": 0.8,
        "qi": 0.3919,
        "mode": "auto"
      },
      {
        "t": 27.56,
        "levels": [
          0.7807
        ],
        "sp": 0.8,
        "qi": 0.3923,
        "mode": "auto"
      },
      {
        "t": 28.08,
        "levels": [
          0.7817
        ],
        "sp": 0.8,
        "qi": 0.3927,
        "mode": "auto"
      },
      {
        "t": 28.6,
        "levels": [
          0.7826
        ],
        "sp": 0.8,
        "qi": 0.393,
        "mode": "auto"
      },
      {
        "t": 29.12,
        "levels": [
          0.7835
        ],
        "sp": 0.8,
        "qi": 0.3934,
        "mode": "auto"
      },
      {
        "t": 29.64,
        "levels": [
          0.7843
        ],
        "sp": 0.8,
        "qi": 0.3937,
        "mode": "auto"
      },
      {
        "t": 30.16,
        "levels": [
          0.7851
        ],
        "sp": 0.8,
        "qi": 0.3941,
        "mode": "auto"
      },
      {
        "t": 30.68,
        "levels": [
          0.7859
        ],
        "sp": 0.8,
        "qi": 0.3944,
        "mode": "auto"
      },
      {
        "t": 31.2,
        "levels": [
          0.7866
        ],
        "sp": 0.8,
        "qi": 0.3946,
        "mode": "auto"
      },
      {
        "t": 31.72,
        "levels": [
          0.7873
        ],
        "sp": 0.8,
        "qi": 0.3949,
        "mode": "auto"
      },
      {
        "t": 32.24,
        "levels": [
          0.7879
        ],
        "sp": 0.8,
        "qi": 0.3952,
        "mode": "auto"
      },
      {
        "t": 32.76,
        "levels": [
          0.7885
        ],
        "sp": 0.8,
        "qi": 0.3954,
        "mode": "auto"
      },
      {
        "t": 33.28,
        "levels": [
          0.7891
        ],
        "sp": 0.8,
        "qi": 0.3957,
        "mode": "auto"
      },
      {
        "t": 33.8,
        "levels": [
          0.7897
        ],
        "sp": 0.8,
        "qi": 0.3959,
        "mode": "auto"
      },
      {
        "t": 34.32,
        "levels": [
          0.7902
        ],
        "sp": 0.8,
        "qi": 0.3961,
        "mode": "auto"
      },
      {
        "t": 34.84,
        "levels": [
          0.7907
        ],
        "sp": 0.8,
        "qi": 0.3963,
        "mode": "auto"
      },
      {
        "t": 35.36,
        "levels": [
          0.7912
        ],
        "sp": 0.8,
        "qi": 0.3965,
        "mode": "auto"
      },
      {
        "t": 35.88,
        "levels": [
          0.7916
        ],
        "sp": 0.8,
        "qi": 0.3967,
        "mode": "auto"
      },
      {
        "t": 36.4,
        "levels": [
          0.7921
        ],
        "sp": 0.8,
        "qi": 0.3968,
        "mode": "auto"
      },
      {
        "t": 36.92,
        "levels": [
          0.7925
        ],
        "sp": 0.8,
        "qi": 0.397,
        "mode": "auto"
      },
      {
        "t": 37.44,
        "levels": [
          0.7928
        ],
        "sp": 0.8,
        "qi": 0.3971,
        "mode": "auto"
      },
      {
        "t": 37.96,
        "levels": [
          0.7932
        ],
        "sp": 0.8,
        "qi": 0.3973,
        "mode": "auto"
      },
      {
        "t": 38.48,
        "levels": [
          0.7936
        ],
        "sp": 0.8,
        "qi": 0.3974,
        "mode": "auto"
      },
      {
        "t": 39,
        "levels": [
          0.7939
        ],
        "sp": 0.8,
        "qi": 0.3976,
        "mode": "auto"
      },
      {
        "t": 39.52,
        "levels": [
          0.7942
        ],
        "sp": 0.8,
        "qi": 0.3977,
        "mode": "auto"
      },
      {
        "t": 40,
        "levels": [
          0.7945
        ],
        "sp": 0.8,
        "qi": 0.3978,
        "mode": "auto"
      }
    ]
  },
  {
    "id": "demo-lin-series",
    "name": "林晓雯",
    "student": "student",
    "experiment": "串联多容水槽 PID 控制",
    "kind": "series",
    "submittedAt": "2026-12-02T02:42:00.000Z",
    "script": "/**\n * error  偏差，目标液位 − 测量液位，单位 m\n * dt     控制周期，单位 s\n * kp     比例系数\n * ki     积分系数\n * kd     微分系数\n * uMin   进水流量下限，单位 m³/s\n * uMax   进水流量上限，单位 m³/s\n * state  上一拍的 state.integral、state.prevError\n */\nfunction discretePid({ error, dt, kp, ki, kd, uMin, uMax, state }) {\n  const e = error;\n  const integral = state.integral || 0;\n  let derivative = 0;\n  if (state.prevError !== undefined && dt > 0) {\n    derivative = kd * (e - state.prevError) / dt;\n  }\n\n  let u = kp * e + integral + derivative;\n  if (u > uMax) u = uMax;\n  if (u < uMin) u = uMin;\n\n  const hold = (u === uMax && e > 0) || (u === uMin && e < 0);\n  if (!hold) state.integral = integral + ki * e * dt;\n  state.prevError = e;\n  return u;\n}\n",
    "config": {
      "N": 3,
      "A": 1,
      "R": 2,
      "R1": 2,
      "R2": 2,
      "H0": 0.15,
      "sp": 0.6,
      "kp": 0.35,
      "ki": 0.04,
      "kd": 0.02,
      "qi": 0.08
    },
    "speed": 1,
    "time": 25,
    "pv": 0.502,
    "sp": 0.6,
    "error": 0.098,
    "qi": 0.266,
    "mode": "auto",
    "samples": [
      {
        "t": 0,
        "levels": [
          0.15,
          0.15,
          0.15
        ],
        "sp": 0.6,
        "qi": 0.08,
        "mode": "auto"
      },
      {
        "t": 0.32,
        "levels": [
          0.1752,
          0.1519,
          0.1501
        ],
        "sp": 0.6,
        "qi": 0.1629,
        "mode": "auto"
      },
      {
        "t": 0.64,
        "levels": [
          0.1984,
          0.1572,
          0.1507
        ],
        "sp": 0.6,
        "qi": 0.1684,
        "mode": "auto"
      },
      {
        "t": 0.96,
        "levels": [
          0.2197,
          0.1649,
          0.1522
        ],
        "sp": 0.6,
        "qi": 0.1735,
        "mode": "auto"
      },
      {
        "t": 1.28,
        "levels": [
          0.2393,
          0.1745,
          0.1548
        ],
        "sp": 0.6,
        "qi": 0.1783,
        "mode": "auto"
      },
      {
        "t": 1.6,
        "levels": [
          0.2573,
          0.1855,
          0.1586
        ],
        "sp": 0.6,
        "qi": 0.1826,
        "mode": "auto"
      },
      {
        "t": 1.92,
        "levels": [
          0.2739,
          0.1974,
          0.1634
        ],
        "sp": 0.6,
        "qi": 0.1865,
        "mode": "auto"
      },
      {
        "t": 2.24,
        "levels": [
          0.2891,
          0.2099,
          0.1694
        ],
        "sp": 0.6,
        "qi": 0.1899,
        "mode": "auto"
      },
      {
        "t": 2.56,
        "levels": [
          0.3031,
          0.2227,
          0.1763
        ],
        "sp": 0.6,
        "qi": 0.1929,
        "mode": "auto"
      },
      {
        "t": 2.88,
        "levels": [
          0.3157,
          0.2355,
          0.1842
        ],
        "sp": 0.6,
        "qi": 0.1956,
        "mode": "auto"
      },
      {
        "t": 3.2,
        "levels": [
          0.3272,
          0.2483,
          0.1927
        ],
        "sp": 0.6,
        "qi": 0.1978,
        "mode": "auto"
      },
      {
        "t": 3.52,
        "levels": [
          0.3377,
          0.2607,
          0.2019
        ],
        "sp": 0.6,
        "qi": 0.1997,
        "mode": "auto"
      },
      {
        "t": 3.84,
        "levels": [
          0.3471,
          0.2728,
          0.2115
        ],
        "sp": 0.6,
        "qi": 0.2014,
        "mode": "auto"
      },
      {
        "t": 4.16,
        "levels": [
          0.3556,
          0.2845,
          0.2215
        ],
        "sp": 0.6,
        "qi": 0.2028,
        "mode": "auto"
      },
      {
        "t": 4.48,
        "levels": [
          0.3632,
          0.2956,
          0.2316
        ],
        "sp": 0.6,
        "qi": 0.2041,
        "mode": "auto"
      },
      {
        "t": 4.8,
        "levels": [
          0.37,
          0.3061,
          0.2419
        ],
        "sp": 0.6,
        "qi": 0.2051,
        "mode": "auto"
      },
      {
        "t": 5.12,
        "levels": [
          0.3761,
          0.316,
          0.2522
        ],
        "sp": 0.6,
        "qi": 0.2061,
        "mode": "auto"
      },
      {
        "t": 5.44,
        "levels": [
          0.3816,
          0.3253,
          0.2623
        ],
        "sp": 0.6,
        "qi": 0.2069,
        "mode": "auto"
      },
      {
        "t": 5.76,
        "levels": [
          0.3865,
          0.334,
          0.2723
        ],
        "sp": 0.6,
        "qi": 0.2077,
        "mode": "auto"
      },
      {
        "t": 6.08,
        "levels": [
          0.3909,
          0.3421,
          0.282
        ],
        "sp": 0.6,
        "qi": 0.2084,
        "mode": "auto"
      },
      {
        "t": 6.4,
        "levels": [
          0.3948,
          0.3496,
          0.2915
        ],
        "sp": 0.6,
        "qi": 0.2092,
        "mode": "auto"
      },
      {
        "t": 6.72,
        "levels": [
          0.3984,
          0.3566,
          0.3006
        ],
        "sp": 0.6,
        "qi": 0.2099,
        "mode": "auto"
      },
      {
        "t": 7.04,
        "levels": [
          0.4017,
          0.363,
          0.3094
        ],
        "sp": 0.6,
        "qi": 0.2106,
        "mode": "auto"
      },
      {
        "t": 7.36,
        "levels": [
          0.4047,
          0.369,
          0.3178
        ],
        "sp": 0.6,
        "qi": 0.2114,
        "mode": "auto"
      },
      {
        "t": 7.68,
        "levels": [
          0.4075,
          0.3745,
          0.3258
        ],
        "sp": 0.6,
        "qi": 0.2122,
        "mode": "auto"
      },
      {
        "t": 8,
        "levels": [
          0.4101,
          0.3796,
          0.3334
        ],
        "sp": 0.6,
        "qi": 0.213,
        "mode": "auto"
      },
      {
        "t": 8.32,
        "levels": [
          0.4126,
          0.3843,
          0.3406
        ],
        "sp": 0.6,
        "qi": 0.2139,
        "mode": "auto"
      },
      {
        "t": 8.64,
        "levels": [
          0.415,
          0.3886,
          0.3474
        ],
        "sp": 0.6,
        "qi": 0.2148,
        "mode": "auto"
      },
      {
        "t": 8.96,
        "levels": [
          0.4173,
          0.3927,
          0.3538
        ],
        "sp": 0.6,
        "qi": 0.2158,
        "mode": "auto"
      },
      {
        "t": 9.28,
        "levels": [
          0.4196,
          0.3965,
          0.3598
        ],
        "sp": 0.6,
        "qi": 0.2168,
        "mode": "auto"
      },
      {
        "t": 9.6,
        "levels": [
          0.4218,
          0.4001,
          0.3655
        ],
        "sp": 0.6,
        "qi": 0.2178,
        "mode": "auto"
      },
      {
        "t": 9.92,
        "levels": [
          0.424,
          0.4035,
          0.3709
        ],
        "sp": 0.6,
        "qi": 0.2189,
        "mode": "auto"
      },
      {
        "t": 10.24,
        "levels": [
          0.4263,
          0.4067,
          0.376
        ],
        "sp": 0.6,
        "qi": 0.2201,
        "mode": "auto"
      },
      {
        "t": 10.56,
        "levels": [
          0.4285,
          0.4098,
          0.3807
        ],
        "sp": 0.6,
        "qi": 0.2213,
        "mode": "auto"
      },
      {
        "t": 10.88,
        "levels": [
          0.4308,
          0.4127,
          0.3853
        ],
        "sp": 0.6,
        "qi": 0.2225,
        "mode": "auto"
      },
      {
        "t": 11.2,
        "levels": [
          0.4331,
          0.4155,
          0.3895
        ],
        "sp": 0.6,
        "qi": 0.2237,
        "mode": "auto"
      },
      {
        "t": 11.52,
        "levels": [
          0.4354,
          0.4183,
          0.3936
        ],
        "sp": 0.6,
        "qi": 0.225,
        "mode": "auto"
      },
      {
        "t": 11.84,
        "levels": [
          0.4378,
          0.421,
          0.3974
        ],
        "sp": 0.6,
        "qi": 0.2263,
        "mode": "auto"
      },
      {
        "t": 12.16,
        "levels": [
          0.4402,
          0.4237,
          0.4011
        ],
        "sp": 0.6,
        "qi": 0.2276,
        "mode": "auto"
      },
      {
        "t": 12.48,
        "levels": [
          0.4426,
          0.4263,
          0.4047
        ],
        "sp": 0.6,
        "qi": 0.2289,
        "mode": "auto"
      },
      {
        "t": 12.8,
        "levels": [
          0.445,
          0.4289,
          0.4081
        ],
        "sp": 0.6,
        "qi": 0.2302,
        "mode": "auto"
      },
      {
        "t": 13.12,
        "levels": [
          0.4475,
          0.4315,
          0.4113
        ],
        "sp": 0.6,
        "qi": 0.2314,
        "mode": "auto"
      },
      {
        "t": 13.44,
        "levels": [
          0.45,
          0.434,
          0.4145
        ],
        "sp": 0.6,
        "qi": 0.2327,
        "mode": "auto"
      },
      {
        "t": 13.76,
        "levels": [
          0.4525,
          0.4366,
          0.4176
        ],
        "sp": 0.6,
        "qi": 0.234,
        "mode": "auto"
      },
      {
        "t": 14.08,
        "levels": [
          0.455,
          0.4391,
          0.4206
        ],
        "sp": 0.6,
        "qi": 0.2353,
        "mode": "auto"
      },
      {
        "t": 14.4,
        "levels": [
          0.4575,
          0.4417,
          0.4235
        ],
        "sp": 0.6,
        "qi": 0.2366,
        "mode": "auto"
      },
      {
        "t": 14.72,
        "levels": [
          0.46,
          0.4442,
          0.4264
        ],
        "sp": 0.6,
        "qi": 0.2378,
        "mode": "auto"
      },
      {
        "t": 15.04,
        "levels": [
          0.4625,
          0.4467,
          0.4292
        ],
        "sp": 0.6,
        "qi": 0.239,
        "mode": "auto"
      },
      {
        "t": 15.36,
        "levels": [
          0.465,
          0.4492,
          0.432
        ],
        "sp": 0.6,
        "qi": 0.2402,
        "mode": "auto"
      },
      {
        "t": 15.68,
        "levels": [
          0.4675,
          0.4518,
          0.4347
        ],
        "sp": 0.6,
        "qi": 0.2414,
        "mode": "auto"
      },
      {
        "t": 16,
        "levels": [
          0.4699,
          0.4543,
          0.4374
        ],
        "sp": 0.6,
        "qi": 0.2426,
        "mode": "auto"
      },
      {
        "t": 16.32,
        "levels": [
          0.4723,
          0.4568,
          0.4401
        ],
        "sp": 0.6,
        "qi": 0.2437,
        "mode": "auto"
      },
      {
        "t": 16.64,
        "levels": [
          0.4747,
          0.4593,
          0.4428
        ],
        "sp": 0.6,
        "qi": 0.2448,
        "mode": "auto"
      },
      {
        "t": 16.96,
        "levels": [
          0.4771,
          0.4617,
          0.4454
        ],
        "sp": 0.6,
        "qi": 0.2459,
        "mode": "auto"
      },
      {
        "t": 17.28,
        "levels": [
          0.4794,
          0.4642,
          0.448
        ],
        "sp": 0.6,
        "qi": 0.2469,
        "mode": "auto"
      },
      {
        "t": 17.6,
        "levels": [
          0.4817,
          0.4666,
          0.4506
        ],
        "sp": 0.6,
        "qi": 0.248,
        "mode": "auto"
      },
      {
        "t": 17.92,
        "levels": [
          0.484,
          0.469,
          0.4531
        ],
        "sp": 0.6,
        "qi": 0.249,
        "mode": "auto"
      },
      {
        "t": 18.24,
        "levels": [
          0.4862,
          0.4714,
          0.4557
        ],
        "sp": 0.6,
        "qi": 0.2499,
        "mode": "auto"
      },
      {
        "t": 18.56,
        "levels": [
          0.4884,
          0.4738,
          0.4582
        ],
        "sp": 0.6,
        "qi": 0.2509,
        "mode": "auto"
      },
      {
        "t": 18.88,
        "levels": [
          0.4905,
          0.4761,
          0.4606
        ],
        "sp": 0.6,
        "qi": 0.2518,
        "mode": "auto"
      },
      {
        "t": 19.2,
        "levels": [
          0.4926,
          0.4784,
          0.4631
        ],
        "sp": 0.6,
        "qi": 0.2527,
        "mode": "auto"
      },
      {
        "t": 19.52,
        "levels": [
          0.4947,
          0.4806,
          0.4655
        ],
        "sp": 0.6,
        "qi": 0.2536,
        "mode": "auto"
      },
      {
        "t": 19.84,
        "levels": [
          0.4967,
          0.4829,
          0.4679
        ],
        "sp": 0.6,
        "qi": 0.2545,
        "mode": "auto"
      },
      {
        "t": 20.16,
        "levels": [
          0.4986,
          0.4851,
          0.4703
        ],
        "sp": 0.6,
        "qi": 0.2554,
        "mode": "auto"
      },
      {
        "t": 20.48,
        "levels": [
          0.5006,
          0.4872,
          0.4727
        ],
        "sp": 0.6,
        "qi": 0.2562,
        "mode": "auto"
      },
      {
        "t": 20.8,
        "levels": [
          0.5024,
          0.4893,
          0.475
        ],
        "sp": 0.6,
        "qi": 0.257,
        "mode": "auto"
      },
      {
        "t": 21.12,
        "levels": [
          0.5043,
          0.4914,
          0.4773
        ],
        "sp": 0.6,
        "qi": 0.2578,
        "mode": "auto"
      },
      {
        "t": 21.44,
        "levels": [
          0.5061,
          0.4934,
          0.4795
        ],
        "sp": 0.6,
        "qi": 0.2586,
        "mode": "auto"
      },
      {
        "t": 21.76,
        "levels": [
          0.5078,
          0.4954,
          0.4817
        ],
        "sp": 0.6,
        "qi": 0.2593,
        "mode": "auto"
      },
      {
        "t": 22.08,
        "levels": [
          0.5095,
          0.4974,
          0.4839
        ],
        "sp": 0.6,
        "qi": 0.2601,
        "mode": "auto"
      },
      {
        "t": 22.4,
        "levels": [
          0.5112,
          0.4993,
          0.486
        ],
        "sp": 0.6,
        "qi": 0.2608,
        "mode": "auto"
      },
      {
        "t": 22.72,
        "levels": [
          0.5129,
          0.5012,
          0.4881
        ],
        "sp": 0.6,
        "qi": 0.2615,
        "mode": "auto"
      },
      {
        "t": 23.04,
        "levels": [
          0.5145,
          0.5031,
          0.4902
        ],
        "sp": 0.6,
        "qi": 0.2622,
        "mode": "auto"
      },
      {
        "t": 23.36,
        "levels": [
          0.5161,
          0.5049,
          0.4923
        ],
        "sp": 0.6,
        "qi": 0.2629,
        "mode": "auto"
      },
      {
        "t": 23.68,
        "levels": [
          0.5176,
          0.5066,
          0.4943
        ],
        "sp": 0.6,
        "qi": 0.2635,
        "mode": "auto"
      },
      {
        "t": 24,
        "levels": [
          0.5191,
          0.5084,
          0.4962
        ],
        "sp": 0.6,
        "qi": 0.2642,
        "mode": "auto"
      },
      {
        "t": 24.32,
        "levels": [
          0.5206,
          0.5101,
          0.4981
        ],
        "sp": 0.6,
        "qi": 0.2648,
        "mode": "auto"
      },
      {
        "t": 24.64,
        "levels": [
          0.522,
          0.5117,
          0.5
        ],
        "sp": 0.6,
        "qi": 0.2655,
        "mode": "auto"
      },
      {
        "t": 24.96,
        "levels": [
          0.5235,
          0.5134,
          0.5019
        ],
        "sp": 0.6,
        "qi": 0.2661,
        "mode": "auto"
      },
      {
        "t": 25,
        "levels": [
          0.5236,
          0.5136,
          0.5021
        ],
        "sp": 0.6,
        "qi": 0.2662,
        "mode": "auto"
      }
    ]
  },
  {
    "id": "demo-zhou-interacting",
    "name": "周子轩",
    "student": "student",
    "experiment": "相互作用双容水槽 PID 控制",
    "kind": "interacting",
    "submittedAt": "2026-12-03T08:06:00.000Z",
    "script": "/**\n * error  偏差，目标液位 − 测量液位，单位 m\n * dt     控制周期，单位 s\n * kp     比例系数\n * ki     积分系数\n * kd     微分系数\n * uMin   进水流量下限，单位 m³/s\n * uMax   进水流量上限，单位 m³/s\n * state  上一拍的 state.integral、state.prevError\n */\nfunction discretePid({ error, dt, kp, ki, kd, uMin, uMax, state }) {\n  const e = error;\n  const integral = state.integral || 0;\n  let derivative = 0;\n  if (state.prevError !== undefined && dt > 0) {\n    derivative = kd * (e - state.prevError) / dt;\n  }\n\n  let u = kp * e + integral + derivative;\n  if (u > uMax) u = uMax;\n  if (u < uMin) u = uMin;\n\n  const hold = (u === uMax && e > 0) || (u === uMin && e < 0);\n  if (!hold) state.integral = integral + ki * e * dt;\n  state.prevError = e;\n  return u;\n}\n",
    "config": {
      "N": 2,
      "A": 0.5,
      "R": 2,
      "R1": 1,
      "R2": 4,
      "H0": 0.1,
      "sp": 0.7,
      "kp": 6,
      "ki": 1.2,
      "kd": 0,
      "qi": 0.02
    },
    "speed": 1,
    "time": 15,
    "pv": 0.699,
    "sp": 0.7,
    "error": 0.001,
    "qi": 0.175,
    "mode": "auto",
    "samples": [
      {
        "t": 0,
        "levels": [
          0.1,
          0.1
        ],
        "sp": 0.7,
        "qi": 0.02,
        "mode": "auto"
      },
      {
        "t": 0.2,
        "levels": [
          0.7734,
          0.2127
        ],
        "sp": 0.7,
        "qi": 2,
        "mode": "auto"
      },
      {
        "t": 0.4,
        "levels": [
          1.2625,
          0.4621
        ],
        "sp": 0.7,
        "qi": 1.6069,
        "mode": "auto"
      },
      {
        "t": 0.6,
        "levels": [
          1.2865,
          0.6939
        ],
        "sp": 0.7,
        "qi": 0.1918,
        "mode": "auto"
      },
      {
        "t": 0.8,
        "levels": [
          1.1144,
          0.7942
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 1,
        "levels": [
          1.0136,
          0.814
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 1.2,
        "levels": [
          0.946,
          0.8007
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 1.4,
        "levels": [
          0.8937,
          0.7743
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 1.6,
        "levels": [
          0.8489,
          0.7432
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 1.8,
        "levels": [
          0.8084,
          0.711
        ],
        "sp": 0.7,
        "qi": 0,
        "mode": "auto"
      },
      {
        "t": 2,
        "levels": [
          0.7958,
          0.6819
        ],
        "sp": 0.7,
        "qi": 0.1459,
        "mode": "auto"
      },
      {
        "t": 2.2,
        "levels": [
          0.825,
          0.6686
        ],
        "sp": 0.7,
        "qi": 0.2427,
        "mode": "auto"
      },
      {
        "t": 2.4,
        "levels": [
          0.8558,
          0.6708
        ],
        "sp": 0.7,
        "qi": 0.2441,
        "mode": "auto"
      },
      {
        "t": 2.6,
        "levels": [
          0.869,
          0.679
        ],
        "sp": 0.7,
        "qi": 0.2023,
        "mode": "auto"
      },
      {
        "t": 2.8,
        "levels": [
          0.8669,
          0.6853
        ],
        "sp": 0.7,
        "qi": 0.1667,
        "mode": "auto"
      },
      {
        "t": 3,
        "levels": [
          0.8597,
          0.6873
        ],
        "sp": 0.7,
        "qi": 0.1556,
        "mode": "auto"
      },
      {
        "t": 3.2,
        "levels": [
          0.855,
          0.6865
        ],
        "sp": 0.7,
        "qi": 0.1621,
        "mode": "auto"
      },
      {
        "t": 3.4,
        "levels": [
          0.8548,
          0.6854
        ],
        "sp": 0.7,
        "qi": 0.1725,
        "mode": "auto"
      },
      {
        "t": 3.6,
        "levels": [
          0.857,
          0.6851
        ],
        "sp": 0.7,
        "qi": 0.1783,
        "mode": "auto"
      },
      {
        "t": 3.8,
        "levels": [
          0.8594,
          0.6857
        ],
        "sp": 0.7,
        "qi": 0.1786,
        "mode": "auto"
      },
      {
        "t": 4,
        "levels": [
          0.8608,
          0.6867
        ],
        "sp": 0.7,
        "qi": 0.1762,
        "mode": "auto"
      },
      {
        "t": 4.2,
        "levels": [
          0.8612,
          0.6876
        ],
        "sp": 0.7,
        "qi": 0.1742,
        "mode": "auto"
      },
      {
        "t": 4.4,
        "levels": [
          0.8613,
          0.6881
        ],
        "sp": 0.7,
        "qi": 0.1735,
        "mode": "auto"
      },
      {
        "t": 4.6,
        "levels": [
          0.8615,
          0.6885
        ],
        "sp": 0.7,
        "qi": 0.1739,
        "mode": "auto"
      },
      {
        "t": 4.8,
        "levels": [
          0.862,
          0.6889
        ],
        "sp": 0.7,
        "qi": 0.1745,
        "mode": "auto"
      },
      {
        "t": 5,
        "levels": [
          0.8626,
          0.6893
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 5.2,
        "levels": [
          0.8632,
          0.6897
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 5.4,
        "levels": [
          0.8637,
          0.6901
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 5.6,
        "levels": [
          0.8641,
          0.6905
        ],
        "sp": 0.7,
        "qi": 0.1746,
        "mode": "auto"
      },
      {
        "t": 5.8,
        "levels": [
          0.8645,
          0.6909
        ],
        "sp": 0.7,
        "qi": 0.1746,
        "mode": "auto"
      },
      {
        "t": 6,
        "levels": [
          0.8649,
          0.6912
        ],
        "sp": 0.7,
        "qi": 0.1746,
        "mode": "auto"
      },
      {
        "t": 6.2,
        "levels": [
          0.8653,
          0.6916
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 6.4,
        "levels": [
          0.8657,
          0.6919
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 6.6,
        "levels": [
          0.866,
          0.6922
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 6.8,
        "levels": [
          0.8664,
          0.6925
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 7,
        "levels": [
          0.8667,
          0.6928
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 7.2,
        "levels": [
          0.8671,
          0.6931
        ],
        "sp": 0.7,
        "qi": 0.1747,
        "mode": "auto"
      },
      {
        "t": 7.4,
        "levels": [
          0.8674,
          0.6934
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 7.6,
        "levels": [
          0.8677,
          0.6936
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 7.8,
        "levels": [
          0.868,
          0.6939
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 8,
        "levels": [
          0.8682,
          0.6941
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 8.2,
        "levels": [
          0.8685,
          0.6943
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 8.4,
        "levels": [
          0.8687,
          0.6946
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 8.6,
        "levels": [
          0.869,
          0.6948
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 8.8,
        "levels": [
          0.8692,
          0.695
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 9,
        "levels": [
          0.8695,
          0.6952
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 9.2,
        "levels": [
          0.8697,
          0.6954
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 9.4,
        "levels": [
          0.8699,
          0.6955
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 9.6,
        "levels": [
          0.8701,
          0.6957
        ],
        "sp": 0.7,
        "qi": 0.1748,
        "mode": "auto"
      },
      {
        "t": 9.8,
        "levels": [
          0.8703,
          0.6959
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 10,
        "levels": [
          0.8705,
          0.696
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 10.2,
        "levels": [
          0.8706,
          0.6962
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 10.4,
        "levels": [
          0.8708,
          0.6964
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 10.6,
        "levels": [
          0.871,
          0.6965
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 10.8,
        "levels": [
          0.8711,
          0.6966
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 11,
        "levels": [
          0.8713,
          0.6968
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 11.2,
        "levels": [
          0.8714,
          0.6969
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 11.4,
        "levels": [
          0.8716,
          0.697
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 11.6,
        "levels": [
          0.8717,
          0.6971
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 11.8,
        "levels": [
          0.8718,
          0.6972
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 12,
        "levels": [
          0.8719,
          0.6973
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 12.2,
        "levels": [
          0.8721,
          0.6975
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 12.4,
        "levels": [
          0.8722,
          0.6975
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 12.6,
        "levels": [
          0.8723,
          0.6976
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 12.8,
        "levels": [
          0.8724,
          0.6977
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 13,
        "levels": [
          0.8725,
          0.6978
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 13.2,
        "levels": [
          0.8726,
          0.6979
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 13.4,
        "levels": [
          0.8727,
          0.698
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 13.6,
        "levels": [
          0.8728,
          0.6981
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 13.8,
        "levels": [
          0.8729,
          0.6981
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 14,
        "levels": [
          0.873,
          0.6982
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 14.2,
        "levels": [
          0.873,
          0.6983
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 14.4,
        "levels": [
          0.8731,
          0.6984
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 14.6,
        "levels": [
          0.8732,
          0.6984
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 14.8,
        "levels": [
          0.8733,
          0.6985
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      },
      {
        "t": 15,
        "levels": [
          0.8733,
          0.6985
        ],
        "sp": 0.7,
        "qi": 0.1749,
        "mode": "auto"
      }
    ]
  }
];
